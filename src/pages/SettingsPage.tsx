import React, { useRef } from 'react';
import { Download, Upload, Trash2, Sun, Moon, Database, BellRing } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { useData } from '../contexts/DataContext';
import { useToast } from '../contexts/ToastContext';
import { PageHeader } from '../components/common/PageHeader';
import { DateFormatOption, StagingStoreSnapshot } from '../types';
import { downloadTextFile } from '../utils/templates';
import { exportRecordsToCsv } from '../utils/exportUtils';

export const SettingsPage: React.FC = () => {
  const { theme, setTheme } = useTheme();
  const {
    settings,
    updateSettings,
    uploadedRecords,
    activeRecords,
    exportBackupJson,
    restoreBackupJson,
    resetUploadedData,
  } = useData();
  const { addToast } = useToast();
  const restoreInputRef = useRef<HTMLInputElement>(null);

  const handleBackupDownload = () => {
    const snapshot = exportBackupJson();
    downloadTextFile(
      `cws-insights-backup-${new Date().toISOString().slice(0, 10)}.json`,
      JSON.stringify(snapshot, null, 2),
      'application/json'
    );
    addToast('Backup downloaded', 'Save this JSON file in Google Drive for safekeeping.', 'success');
  };

  const handleRestoreFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as StagingStoreSnapshot;
        if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.records)) {
          throw new Error('Invalid backup JSON structure.');
        }
        restoreBackupJson(parsed);
        addToast('Backup restored', `Restored ${parsed.records.length} uploaded records.`, 'success');
      } catch (err) {
        addToast(
          'Restore failed',
          err instanceof Error ? err.message : 'Could not parse backup file.',
          'error'
        );
      }
    };
    reader.readAsText(file);
  };

  const handleReset = () => {
    if (window.confirm('Clear all locally uploaded CSV data and reset Source Register to TS2596 defaults?')) {
      resetUploadedData();
      updateSettings({ dataMode: 'demo' });
      addToast('Local store reset', 'Reverted to clean TS2596 defaults and Demo data mode.', 'info');
    }
  };

  return (
    <div>
      <PageHeader
        title="Settings & Backup"
        subtitle="Configure theme, date format, alert thresholds, data source mode, and JSON backups stored locally in your browser."
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Appearance & Formatting */}
        <div className="card p-6 space-y-5">
          <h2 className="text-base font-bold font-display">Appearance & Formatting</h2>

          <div>
            <label className="text-xs font-semibold block mb-2">Theme</label>
            <div className="flex gap-2">
              <button
                onClick={() => setTheme('light')}
                className={`flex-1 py-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 ${
                  theme === 'light'
                    ? 'bg-forest-800 text-white border-forest-800'
                    : 'border-earth-200 dark:border-forest-700'
                }`}
              >
                <Sun className="w-4 h-4" /> Light Mode
              </button>
              <button
                onClick={() => setTheme('dark')}
                className={`flex-1 py-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 ${
                  theme === 'dark'
                    ? 'bg-forest-800 text-amberwarm-300 border-forest-600'
                    : 'border-earth-200 dark:border-forest-700'
                }`}
              >
                <Moon className="w-4 h-4" /> Dark Mode
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="date-fmt" className="text-xs font-semibold block mb-1.5">
              Date Display Format
            </label>
            <select
              id="date-fmt"
              value={settings.dateFormat}
              onChange={(e) => updateSettings({ dateFormat: e.target.value as DateFormatOption })}
              className="input-field"
            >
              <option value="DD/MM/YYYY">DD/MM/YYYY (Indian standard)</option>
              <option value="DD MMM YYYY">DD MMM YYYY (e.g. 31 Dec 2026)</option>
              <option value="YYYY-MM-DD">YYYY-MM-DD (ISO)</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold block mb-2 flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5" /> Active Data Mode
            </label>
            <div className="flex gap-2">
              <button
                onClick={() => updateSettings({ dataMode: 'demo' })}
                className={`flex-1 py-2.5 rounded-xl border text-xs font-semibold ${
                  settings.dataMode === 'demo'
                    ? 'bg-amberwarm-500 text-white border-amberwarm-500'
                    : 'border-earth-200 dark:border-forest-700'
                }`}
              >
                Demo / Seed Data
              </button>
              <button
                onClick={() => updateSettings({ dataMode: 'live' })}
                className={`flex-1 py-2.5 rounded-xl border text-xs font-semibold ${
                  settings.dataMode === 'live'
                    ? 'bg-forest-800 text-white border-forest-800'
                    : 'border-earth-200 dark:border-forest-700'
                }`}
              >
                Uploaded Data ({uploadedRecords.length} rows)
              </button>
            </div>
          </div>
        </div>

        {/* Alert Thresholds */}
        <div className="card p-6 space-y-4">
          <h2 className="text-base font-bold font-display flex items-center gap-2">
            <BellRing className="w-4 h-4 text-amberwarm-600" /> Alert Thresholds
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold block mb-1">Stale Manual Data (days)</label>
              <input
                type="number"
                min={7}
                max={120}
                value={settings.thresholds.staleManualDays}
                onChange={(e) =>
                  updateSettings({
                    thresholds: { ...settings.thresholds, staleManualDays: Number(e.target.value) || 35 },
                  })
                }
                className="input-field"
              />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">WoW Donation Drop (%)</label>
              <input
                type="number"
                min={5}
                max={80}
                value={settings.thresholds.donationDropPercent}
                onChange={(e) =>
                  updateSettings({
                    thresholds: { ...settings.thresholds, donationDropPercent: Number(e.target.value) || 15 },
                  })
                }
                className="input-field"
              />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">Email Open Decline (pts)</label>
              <input
                type="number"
                min={1}
                max={25}
                value={settings.thresholds.emailOpenDropPercent}
                onChange={(e) =>
                  updateSettings({
                    thresholds: { ...settings.thresholds, emailOpenDropPercent: Number(e.target.value) || 4 },
                  })
                }
                className="input-field"
              />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">Min Payment Success (%)</label>
              <input
                type="number"
                min={50}
                max={99}
                value={settings.thresholds.minPaymentSuccessRate}
                onChange={(e) =>
                  updateSettings({
                    thresholds: { ...settings.thresholds, minPaymentSuccessRate: Number(e.target.value) || 93 },
                  })
                }
                className="input-field"
              />
            </div>
          </div>
          <p className="text-[11px] text-earth-600 dark:text-earth-400">
            Changes apply immediately to Alerts & Insights and source freshness badges.
          </p>
        </div>

        {/* Backup, Restore, Export & Reset */}
        <div className="lg:col-span-2 card p-6">
          <h2 className="text-base font-bold font-display mb-2">Backup, Restore & Data Export</h2>
          <p className="text-xs text-forest-700 dark:text-earth-300 mb-4">
            Because CWS Insights runs 100% client-side with zero backend servers, export a JSON backup once a month and store it in your CWS Google Drive folder.
          </p>
          <div className="flex flex-wrap gap-3">
            <button onClick={handleBackupDownload} className="btn-primary text-xs py-2.5">
              <Download className="w-4 h-4" /> Download JSON Backup
            </button>
            <button onClick={() => restoreInputRef.current?.click()} className="btn-secondary text-xs py-2.5">
              <Upload className="w-4 h-4" /> Restore JSON Backup
            </button>
            <input
              ref={restoreInputRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleRestoreFile(file);
                e.target.value = '';
              }}
            />
            <button
              onClick={() => exportRecordsToCsv(activeRecords, 'cws-all-metrics-export.csv')}
              className="btn-secondary text-xs py-2.5"
            >
              <Download className="w-4 h-4" /> Export Active Data (CSV)
            </button>
            <button
              onClick={handleReset}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-50 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-900/40 text-red-700 dark:text-red-300 font-medium text-xs transition-colors ml-auto"
            >
              <Trash2 className="w-4 h-4" /> Reset Uploaded Data
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
