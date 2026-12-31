import { MetricRecord, Platform, PlatformId } from '../types';
import { PLATFORM_MAP } from '../data/platforms';

export interface ColumnMatchIssue {
  expectedColumn: string;
  required: boolean;
  suggestedSourceColumn: string | null;
  reason: string;
}

export interface CsvValidationResult {
  isValid: boolean;
  platformId: PlatformId;
  matchedMap: Record<string, string>; // expectedColumn -> uploadedHeader
  missingRequired: ColumnMatchIssue[];
  missingOptional: ColumnMatchIssue[];
  unmappedUploadedColumns: string[];
  plainLanguageErrors: string[];
}

export function normalizeHeader(h: string): string {
  return h
    .trim()
    .toLowerCase()
    .replace(/[()%]/g, '')
    .replace(/[\s/-]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

function similarityScore(a: string, b: string): number {
  const na = normalizeHeader(a);
  const nb = normalizeHeader(b);
  if (na === nb) return 1;
  if (na.includes(nb) || nb.includes(na)) return 0.78;
  const tokensA = new Set(na.split('_').filter(Boolean));
  const tokensB = new Set(nb.split('_').filter(Boolean));
  let overlap = 0;
  for (const t of tokensA) {
    if (tokensB.has(t)) overlap++;
  }
  const denom = Math.max(tokensA.size, tokensB.size, 1);
  return overlap / denom;
}

/**
 * Validates uploaded CSV headers against a platform's schema template.
 * Detects renamed columns ("schema drift") and proposes 1-click mappings.
 */
export function validateCsvHeaders(
  uploadedHeaders: string[],
  platform: Platform
): CsvValidationResult {
  const matchedMap: Record<string, string> = {};
  const usedHeaders = new Set<string>();
  const missingRequired: ColumnMatchIssue[] = [];
  const missingOptional: ColumnMatchIssue[] = [];
  const plainLanguageErrors: string[] = [];

  for (const expected of platform.expectedColumns) {
    const normExpected = normalizeHeader(expected);
    const aliases = (platform.columnAliases[expected] || []).map(normalizeHeader);

    // 1. Exact normalized match
    const exact = uploadedHeaders.find(
      (uh) => !usedHeaders.has(uh) && normalizeHeader(uh) === normExpected
    );
    if (exact) {
      matchedMap[expected] = exact;
      usedHeaders.add(exact);
      continue;
    }

    // 2. Known alias match (e.g., "Amount (INR)" -> "gross_amount")
    const aliasMatch = uploadedHeaders.find(
      (uh) => !usedHeaders.has(uh) && aliases.includes(normalizeHeader(uh))
    );
    if (aliasMatch) {
      const isReq = platform.requiredColumns.includes(expected);
      const issue: ColumnMatchIssue = {
        expectedColumn: expected,
        required: isReq,
        suggestedSourceColumn: aliasMatch,
        reason: `Column '${expected}' appears renamed to '${aliasMatch}'. Map it?`,
      };
      if (isReq) {
        missingRequired.push(issue);
        plainLanguageErrors.push(issue.reason);
      } else {
        missingOptional.push(issue);
      }
      continue;
    }

    // 3. Fuzzy token match suggestion
    let bestHeader: string | null = null;
    let bestScore = 0;
    for (const uh of uploadedHeaders) {
      if (usedHeaders.has(uh)) continue;
      const score = similarityScore(expected, uh);
      if (score > bestScore && score >= 0.45) {
        bestScore = score;
        bestHeader = uh;
      }
    }

    const isReq = platform.requiredColumns.includes(expected);
    const issue: ColumnMatchIssue = {
      expectedColumn: expected,
      required: isReq,
      suggestedSourceColumn: bestHeader,
      reason: bestHeader
        ? `Column '${expected}' was not found. Did '${bestHeader}' replace it?`
        : isReq
          ? `Required column '${expected}' is missing from your CSV.`
          : `Optional column '${expected}' is not present (will be skipped).`,
    };

    if (isReq) {
      missingRequired.push(issue);
      plainLanguageErrors.push(issue.reason);
    } else {
      missingOptional.push(issue);
    }
  }

  const unmappedUploadedColumns = uploadedHeaders.filter((h) => !usedHeaders.has(h));

  return {
    isValid: missingRequired.length === 0,
    platformId: platform.id,
    matchedMap,
    missingRequired,
    missingOptional,
    unmappedUploadedColumns,
    plainLanguageErrors,
  };
}

export function parseDateToIso(raw: string): string | null {
  const s = raw.trim();
  if (!s) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;

  // Handle DD/MM/YYYY or DD-MM-YYYY
  const dmy = s.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if (dmy) {
    const [, dd, mm, yyyy] = dmy;
    const day = dd.padStart(2, '0');
    const month = mm.padStart(2, '0');
    if (Number(month) >= 1 && Number(month) <= 12 && Number(day) >= 1 && Number(day) <= 31) {
      return `${yyyy}-${month}-${day}`;
    }
  }

  // Fallback native Date parse
  const dt = new Date(s);
  if (!Number.isNaN(dt.getTime())) {
    return dt.toISOString().slice(0, 10);
  }
  return null;
}

export function parseNumericValue(raw: unknown): number | null {
  if (raw == null || raw === '') return null;
  const cleaned = String(raw).replace(/[₹$,%\s,]/g, '').trim();
  if (!cleaned) return null;
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : null;
}

/**
 * Converts clean, validated CSV rows into normalised staging MetricRecord entries.
 */
export function convertRowsToMetricRecords(
  rows: Record<string, string | number | null | undefined>[],
  platformId: PlatformId,
  columnMap: Record<string, string>, // expectedColumn -> uploadedHeader
  sourceType: 'manual_csv' | 'live_api' = 'manual_csv'
): { records: MetricRecord[]; skippedRows: number } {
  const platform = PLATFORM_MAP[platformId];
  const nowIso = new Date().toISOString();
  const records: MetricRecord[] = [];
  let skippedRows = 0;

  const dateCol = columnMap['date'];
  const campaignCol = columnMap['campaign'];

  rows.forEach((row, idx) => {
    const rawDate = dateCol ? String(row[dateCol] ?? '') : '';
    const isoDate = parseDateToIso(rawDate);
    if (!isoDate) {
      skippedRows++;
      return;
    }

    const campaignVal = campaignCol && row[campaignCol] ? String(row[campaignCol]).trim() : undefined;

    for (const metricName of platform.numericColumns) {
      const sourceCol = columnMap[metricName];
      if (!sourceCol) continue;
      const numVal = parseNumericValue(row[sourceCol]);
      if (numVal === null) continue;

      records.push({
        id: `upl-${platformId}-${isoDate}-${metricName}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
        date: isoDate,
        platform: platformId,
        metric: metricName,
        value: numVal,
        campaign: campaignVal,
        source_type: sourceType,
        updated_at: nowIso,
      });
    }
  });

  return { records, skippedRows };
}
