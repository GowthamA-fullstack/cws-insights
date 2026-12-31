import React, { useMemo, useRef, useState } from 'react';
import Papa from 'papaparse';
import {
  UploadCloud,
  Download,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  FileSpreadsheet,
  Link2,
  Sparkles,
} from 'lucide-react';
import { PLATFORMS, PLATFORM_MAP } from '../data/platforms';
import { PiiScrubResult, PlatformId } from '../types';
import { useData } from '../contexts/DataContext';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { PageHeader } from '../components/common/PageHeader';
import { scrubPiiRows } from '../utils/piiScrubber';
import {
  CsvValidationResult,
  convertRowsToMetricRecords,
  validateCsvHeaders,
} from '../utils/csvValidator';
import {
  buildCsvTemplateContent,
  downloadSampleDirtyRazorpayCsv,
  downloadTextFile,
} from '../utils/templates';
import { formatDate } from '../utils/format';

type RawRow = Record<string, string | number | null | undefined>;

export const DataUploadCenterPage: React.FC = () => {
  const { importRecords, uploadLogs, settings, updateSettings } = useData();
  const { user, isAdmin } = useAuth();
  const { addToast } = useToast();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedPlatform, setSelectedPlatform] = useState<PlatformId>('razorpay');
  const [dragging, setDragging] = useState(false);

  // Staging state for preview before final import
  const [filename, setFilename] = useState<string>('');
  const [sourceLabel, setSourceLabel] = useState<'CSV Upload' | 'Google Sheets CSV URL'>('CSV Upload');
  const [cleanRows, setCleanRows] = useState<RawRow[]>([]);
  const [cleanHeaders, setCleanHeaders] = useState<string[]>([]);
  const [piiReport, setPiiReport] = useState<PiiScrubResult | null>(null);
  const [validation, setValidation] = useState<CsvValidationResult | null>(null);
  const [manualMap, setManualMap] = useState<Record<string, string>>({});
  const [sheetsUrl, setSheetsUrl] = useState<string>(settings.sheetsUrls.razorpay ?? '');
  const [fetchingSheet, setFetchingSheet] = useState(false);

  const platform = PLATFORM_MAP[selectedPlatform];

  const handlePlatformChange = (id: PlatformId) => {
    setSelectedPlatform(id);
    setSheetsUrl(settings.sheetsUrls[id] ?? '');
    clearPreview();
  };

  const clearPreview = () => {
    setFilename('');
    setCleanRows([]);
    setCleanHeaders([]);
    setPiiReport(null);
    setValidation(null);
    setManualMap({});
  };

  const processParsedCsv = (
    rawRows: RawRow[],
    rawHeaders: string[],
    fileLabel: string,
    srcLabel: 'CSV Upload' | 'Google Sheets CSV URL'
  ) => {
    if (rawRows.length === 0 || rawHeaders.length === 0) {
      addToast('Empty CSV', 'No readable rows or headers were found in this file.', 'error');
      return;
    }

    // 1. MANDATORY PII SCRUBBING FIRST — before saving or rendering anything!
    const { cleanRows: scrubbed, cleanHeaders: safeHeaders, report } = scrubPiiRows(
      rawRows,
      rawHeaders
    );

    // 2. SCHEMA DRIFT VALIDATION on the remaining safe headers
    const valResult = validateCsvHeaders(safeHeaders, PLATFORM_MAP[selectedPlatform]);

    setFilename(fileLabel);
    setSourceLabel(srcLabel);
    setCleanRows(scrubbed);
    setCleanHeaders(safeHeaders);
    setPiiReport(report);
    setValidation(valResult);

    // Pre-populate manualMap with exact matches + blank suggestions (user confirms with 1 click)
    setManualMap({ ...valResult.matchedMap });

    if (report.removedColumns.length > 0) {
      addToast(
        `PII removed: ${report.removedColumns.length} column${report.removedColumns.length === 1 ? '' : 's'}`,
        'Sensitive personal columns were dropped before previewing or saving.',
        'warning'
      );
    } else {
      addToast('CSV parsed safely', `${scrubbed.length} rows scanned with 0 PII columns detected.`, 'success');
    }
  };

  const handleFile = (file: File) => {
    if (!file.name.toLowerCase().endsWith('.csv')) {
      addToast('Unsupported file', 'Please select a standard .csv file exported from the platform.', 'warning');
      return;
    }
    Papa.parse<RawRow>(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const headers = results.meta.fields ?? [];
        processParsedCsv(results.data, headers, file.name, 'CSV Upload');
      },
      error: (err) => {
        addToast('CSV parse failed', err.message, 'error');
      },
    });
  };

  const handleFetchGoogleSheet = async () => {
    const trimmed = sheetsUrl.trim();
    if (!trimmed.startsWith('http')) {
      addToast('Invalid URL', 'Paste a published Google Sheets CSV URL (ending with output=csv).', 'warning');
      return;
    }
    setFetchingSheet(true);
    try {
      const res = await fetch(trimmed);
      if (!res.ok) throw new Error(`HTTP ${res.status} — ensure the sheet is published to the web as CSV.`);
      const text = await res.text();
      const parsed = Papa.parse<RawRow>(text, { header: true, skipEmptyLines: true });
      updateSettings({ sheetsUrls: { [selectedPlatform]: trimmed } });
      processParsedCsv(
        parsed.data,
        parsed.meta.fields ?? [],
        `${selectedPlatform}-google-sheet.csv`,
        'Google Sheets CSV URL'
      );
    } catch (err) {
      addToast(
        'Could not fetch Google Sheet',
        err instanceof Error ? err.message : 'Check CORS / Publish to Web CSV link.',
        'error'
      );
    } finally {
      setFetchingSheet(false);
    }
  };

  const applyOneClickSuggestion = (expectedCol: string, sourceCol: string) => {
    setManualMap((prev) => ({ ...prev, [expectedCol]: sourceCol }));
  };

  const missingRequiredNow = useMemo(() => {
    return platform.requiredColumns.filter((req) => !manualMap[req]);
  }, [platform.requiredColumns, manualMap]);

  const handleConfirmImport = () => {
    if (missingRequiredNow.length > 0) {
      addToast(
        'Map required columns first',
        `Still missing: ${missingRequiredNow.join(', ')}`,
        'warning'
      );
      return;
    }

    const { records, skippedRows } = convertRowsToMetricRecords(
      cleanRows,
      selectedPlatform,
      manualMap,
      platform.connectionType === 'live_api' ? 'live_api' : 'manual_csv'
    );

    if (records.length === 0) {
      addToast('Nothing imported', 'Could not find valid date/numeric rows after mapping.', 'error');
      return;
    }

    importRecords(records, {
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString(),
      platform: selectedPlatform,
      filename,
      rowsImported: cleanRows.length - skippedRows,
      rowsSkipped: skippedRows,
      piiRemovedCount: piiReport?.removedColumns.length ?? 0,
      piiRemovedColumns: piiReport?.removedColumns ?? [],
      mappedColumns: manualMap,
      sourceLabel,
      uploadedBy: user.displayName,
      status: skippedRows > 0 ? 'warning' : 'success',
      notes: `${records.length} metric records written to staging store.`,
    });

    addToast(
      'Import complete!',
      `Saved ${records.length} clean aggregate records for ${platform.shortName}. Switched to Uploaded Data mode.`,
      'success'
    );
    clearPreview();
  };

  return (
    <div>
      <PageHeader
        title="Data Upload Center"
        subtitle="Drag and drop monthly CSV exports — zero code required. Sensitive donor PII is automatically stripped before anything is stored."
        badge={
          <span className="badge bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200">
            <ShieldCheck className="w-3 h-3" /> Client-Side PII Scrubber Active
          </span>
        }
        actions={
          <button
            onClick={downloadSampleDirtyRazorpayCsv}
            className="btn-secondary text-xs py-2"
            title="Downloads a fake test CSV containing PII columns & renamed 'Amount (INR)' header"
          >
            <Sparkles className="w-3.5 h-3.5 text-amberwarm-600" /> Download Test Dirty CSV (PII + Drift)
          </button>
        }
      />

      {!isAdmin && (
        <div className="mb-5 p-3.5 rounded-2xl bg-amberwarm-50 dark:bg-amberwarm-900/20 border border-amberwarm-200 dark:border-amberwarm-800 text-xs text-amberwarm-800 dark:text-amberwarm-200">
          You are viewing as <strong>Viewer</strong>. You can preview CSV files and PII scrub reports, or switch to Admin role in the user menu to import records.
        </div>
      )}

      {/* Platform Selector */}
      <div className="card p-4 mb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-forest-700 dark:text-earth-300 mb-3">
          Step 1 — Select Platform
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
          {PLATFORMS.map((p) => (
            <button
              key={p.id}
              onClick={() => handlePlatformChange(p.id)}
              className={`p-2.5 rounded-xl border text-left transition-all ${
                selectedPlatform === p.id
                  ? 'border-forest-700 bg-forest-800 text-white shadow-sm'
                  : 'border-earth-200 dark:border-forest-700 hover:border-forest-400 bg-earth-50 dark:bg-forest-950/60'
              }`}
            >
              <p className="text-xs font-bold truncate">{p.shortName}</p>
              <p className={`text-[10px] mt-0.5 ${selectedPlatform === p.id ? 'text-amberwarm-300' : 'text-earth-600 dark:text-earth-400'}`}>
                {p.connectionType === 'live_api' ? 'Live / CSV' : 'Manual CSV'}
              </p>
            </button>
          ))}
        </div>

        <div className="mt-4 pt-3 border-t border-earth-100 dark:border-forest-800 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-forest-800 dark:text-earth-200">
            <strong>{platform.name}</strong> — Expected columns:{' '}
            <span className="font-mono text-[11px] bg-earth-100 dark:bg-forest-950 px-2 py-0.5 rounded">
              {platform.expectedColumns.join(', ')}
            </span>
          </div>
          <button
            onClick={() => {
              downloadTextFile(platform.csvFilename, buildCsvTemplateContent(selectedPlatform));
              addToast('Template downloaded', platform.csvFilename, 'info');
            }}
            className="btn-secondary text-xs py-1.5 px-3"
          >
            <Download className="w-3.5 h-3.5" /> Download CSV Template
          </button>
        </div>
      </div>

      {/* Step 2: Dropzone + Optional Google Sheets URL */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div className="lg:col-span-2">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              const file = e.dataTransfer.files?.[0];
              if (file) handleFile(file);
            }}
            onClick={() => fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && fileInputRef.current?.click()}
            className={`card p-10 text-center cursor-pointer border-2 border-dashed transition-all ${
              dragging
                ? 'border-amberwarm-500 bg-amberwarm-50 dark:bg-amberwarm-900/20'
                : 'border-earth-300 dark:border-forest-700 hover:border-forest-500'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,text/csv"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFile(file);
                e.target.value = '';
              }}
            />
            <div className="w-14 h-14 mx-auto rounded-2xl bg-forest-100 dark:bg-forest-800 flex items-center justify-center mb-4">
              <UploadCloud className="w-7 h-7 text-forest-800 dark:text-amberwarm-400" />
            </div>
            <h2 className="text-base font-bold font-display text-forest-950 dark:text-earth-50">
              Drag & drop your {platform.shortName} CSV here
            </h2>
            <p className="text-xs text-forest-700 dark:text-earth-300 mt-1">
              or click to browse files · Everything stays 100% inside your browser
            </p>
            <p className="text-[11px] text-emerald-700 dark:text-emerald-400 mt-3 font-medium">
              Automatic PII filter drops name, email, phone, address, PAN & UPI columns on drop.
            </p>
          </div>
        </div>

        {/* Optional Google Sheets CSV URL */}
        <div className="card p-5 flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-forest-800 dark:text-amberwarm-400 mb-2">
              <Link2 className="w-4 h-4" />
              <h3 className="text-sm font-bold font-display">Optional: Google Sheets CSV URL</h3>
            </div>
            <p className="text-xs text-forest-700 dark:text-earth-300 leading-relaxed">
              In Google Sheets, go to <em>File → Share → Publish to web → CSV</em> and paste the link below for zero-backend staging sync.
            </p>
            <input
              type="url"
              value={sheetsUrl}
              onChange={(e) => setSheetsUrl(e.target.value)}
              placeholder="https://docs.google.com/.../pub?output=csv"
              className="input-field mt-3 text-xs"
            />
          </div>
          <button
            onClick={handleFetchGoogleSheet}
            disabled={fetchingSheet || !sheetsUrl.trim()}
            className="btn-secondary text-xs py-2 w-full"
          >
            {fetchingSheet ? 'Fetching CSV...' : 'Fetch & Scan Sheet CSV'}
          </button>
        </div>
      </div>

      {/* Step 3: PII Scrub Report + Schema Drift Mapper + Preview */}
      {piiReport && validation && (
        <div className="space-y-5 mb-8">
          {/* PII Scrub Report Banner */}
          <div
            className={`card p-5 border-l-4 ${
              piiReport.removedColumns.length > 0
                ? 'border-l-amberwarm-500 bg-amberwarm-50/60 dark:bg-amberwarm-900/15'
                : 'border-l-emerald-600 bg-emerald-50/50 dark:bg-emerald-900/15'
            }`}
          >
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-6 h-6 text-forest-800 dark:text-amberwarm-400 shrink-0 mt-0.5" />
              <div className="flex-1">
                <h3 className="text-sm font-bold text-forest-950 dark:text-earth-50">
                  PII removed: {piiReport.removedColumns.length} column
                  {piiReport.removedColumns.length === 1 ? '' : 's'}
                </h3>
                <p className="text-xs text-forest-800 dark:text-earth-200 mt-1">
                  Scanned {piiReport.rowsProcessed} rows from <strong>{filename}</strong>.{' '}
                  {piiReport.removedColumns.length > 0
                    ? 'The following sensitive columns were permanently discarded BEFORE preview or storage:'
                    : 'No personal name, email, phone, address, or ID columns were detected.'}
                </p>
                {piiReport.patternsMatched.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    {piiReport.patternsMatched.map((m) => (
                      <span
                        key={m.column}
                        className="badge bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-200 border border-red-200 dark:border-red-800"
                      >
                        Dropped: <code className="font-mono">{m.column}</code> ({m.reason})
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Schema Drift Detection & 1-Click Column Mapper */}
          <div className="card p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h3 className="text-sm font-bold font-display flex items-center gap-2">
                {missingRequiredNow.length === 0 ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-amberwarm-600" />
                )}
                Schema Drift Check & Column Mapper
              </h3>
              <span className="text-xs text-earth-600 dark:text-earth-400">
                {missingRequiredNow.length === 0
                  ? 'All required columns mapped!'
                  : `${missingRequiredNow.length} required column(s) need mapping`}
              </span>
            </div>

            {validation.plainLanguageErrors.length > 0 && (
              <div className="mb-4 space-y-2">
                {[...validation.missingRequired, ...validation.missingOptional]
                  .filter((iss) => iss.suggestedSourceColumn && manualMap[iss.expectedColumn] !== iss.suggestedSourceColumn)
                  .map((iss) => (
                    <div
                      key={iss.expectedColumn}
                      className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-amberwarm-50 dark:bg-amberwarm-900/20 border border-amberwarm-200 dark:border-amberwarm-800 text-xs"
                    >
                      <span>{iss.reason}</span>
                      <button
                        onClick={() =>
                          applyOneClickSuggestion(iss.expectedColumn, iss.suggestedSourceColumn!)
                        }
                        className="btn-amber text-xs py-1 px-3"
                      >
                        Map &lsquo;{iss.suggestedSourceColumn}&rsquo; → &lsquo;{iss.expectedColumn}&rsquo;
                      </button>
                    </div>
                  ))}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {platform.expectedColumns.map((exp) => {
                const isReq = platform.requiredColumns.includes(exp);
                return (
                  <div key={exp} className="space-y-1">
                    <label className="text-[11px] font-semibold text-forest-800 dark:text-earth-200 flex items-center gap-1">
                      <code className="font-mono">{exp}</code>
                      {isReq && <span className="text-red-500">*</span>}
                    </label>
                    <select
                      value={manualMap[exp] ?? ''}
                      onChange={(e) =>
                        setManualMap((prev) => ({ ...prev, [exp]: e.target.value }))
                      }
                      className={`input-field py-1.5 text-xs ${
                        isReq && !manualMap[exp] ? 'border-amberwarm-500 ring-1 ring-amberwarm-400' : ''
                      }`}
                    >
                      <option value="">— Skip / Not mapped —</option>
                      {cleanHeaders.map((h) => (
                        <option key={h} value={h}>
                          {h}
                        </option>
                      ))}
                    </select>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Safe Preview Table */}
          <div className="card p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <div>
                <h3 className="text-sm font-bold font-display">
                  Sanitized Preview ({cleanRows.length <= 6 ? `${cleanRows.length}` : `first 6 of ${cleanRows.length}`} rows)
                </h3>
                <p className="text-xs text-forest-700 dark:text-earth-400">
                  Zero PII columns remain in this preview.
                </p>
              </div>
              <div className="flex gap-2">
                <button onClick={clearPreview} className="btn-secondary text-xs py-2">
                  Cancel
                </button>
                <button
                  onClick={handleConfirmImport}
                  disabled={!isAdmin || missingRequiredNow.length > 0}
                  className="btn-primary text-xs py-2"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" /> Import {cleanRows.length} Safe Rows
                </button>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-earth-200 dark:border-forest-800 bg-earth-50 dark:bg-forest-950">
                    {cleanHeaders.map((h) => (
                      <th key={h} className="py-2 px-3 font-mono whitespace-nowrap">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-earth-100 dark:divide-forest-800/60">
                  {cleanRows.slice(0, 6).map((row, idx) => (
                    <tr key={idx}>
                      {cleanHeaders.map((h) => (
                        <td key={h} className="py-2 px-3 whitespace-nowrap">
                          {String(row[h] ?? '')}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Import History Log */}
      <div className="card p-5">
        <h2 className="text-base font-bold font-display text-forest-950 dark:text-earth-50 mb-3">
          Import History Log
        </h2>
        {uploadLogs.length === 0 ? (
          <p className="text-xs text-earth-600 dark:text-earth-400 py-4">
            No CSV imports recorded yet. Upload a file above to see the audit log here.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-earth-200 dark:border-forest-800 uppercase tracking-wider text-forest-700 dark:text-earth-300">
                  <th className="py-2 px-2">Date</th>
                  <th className="py-2 px-2">Platform</th>
                  <th className="py-2 px-2">File / Source</th>
                  <th className="py-2 px-2 text-right">Rows</th>
                  <th className="py-2 px-2">PII Scrubbed</th>
                  <th className="py-2 px-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-earth-100 dark:divide-forest-800/60">
                {uploadLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="py-2.5 px-2 whitespace-nowrap">{formatDate(log.timestamp, settings.dateFormat)}</td>
                    <td className="py-2.5 px-2 font-semibold">{PLATFORM_MAP[log.platform]?.shortName ?? log.platform}</td>
                    <td className="py-2.5 px-2">
                      <span className="font-mono">{log.filename}</span>
                      <span className="block text-[10px] text-earth-500">{log.sourceLabel} · {log.uploadedBy}</span>
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono">{log.rowsImported}</td>
                    <td className="py-2.5 px-2">
                      {log.piiRemovedCount > 0 ? (
                        <span className="badge bg-amberwarm-100 text-amberwarm-800 dark:bg-amberwarm-900/40 dark:text-amberwarm-200">
                          {log.piiRemovedCount} dropped ({log.piiRemovedColumns.join(', ')})
                        </span>
                      ) : (
                        <span className="text-emerald-700 dark:text-emerald-400">0 PII found</span>
                      )}
                    </td>
                    <td className="py-2.5 px-2">
                      <span
                        className={`badge capitalize ${
                          log.status === 'success'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200'
                            : 'bg-amberwarm-100 text-amberwarm-800 dark:bg-amberwarm-900/40 dark:text-amberwarm-200'
                        }`}
                      >
                        {log.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
