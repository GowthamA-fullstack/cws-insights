import { PiiScrubResult } from '../types';

/**
 * Upstream PII detection & scrubbing patterns.
 * Matches column headers (case-insensitive) and samples row values for email/phone patterns
 * so personal donor/subscriber data is NEVER stored or rendered anywhere in CWS Insights.
 */
const PII_HEADER_PATTERNS: { regex: RegExp; reason: string }[] = [
  { regex: /(^|[_\s-])(name|full[_\s-]?name|first[_\s-]?name|last[_\s-]?name|donor[_\s-]?name|customer[_\s-]?name|subscriber[_\s-]?name)($|[_\s-])/i, reason: 'Personal name column' },
  { regex: /(email|e-?mail|mail[_\s-]?id)/i, reason: 'Email address column' },
  { regex: /(phone|mobile|cell|contact|telephone|whatsapp|tel[_\s-]?no)/i, reason: 'Phone / contact number column' },
  { regex: /(address|billing[_\s-]?addr|street|city|postal|zip|pincode|pin[_\s-]?code|state|locality)/i, reason: 'Postal / billing address column' },
  { regex: /(pan[_\s-]?no|^pan$|aadhaar|aadhar|gstin|tax[_\s-]?id|upi|vpa|card[_\s-]?no|card[_\s-]?last|account[_\s-]?no|bank)/i, reason: 'Financial / identity document column' },
  { regex: /(donor[_\s-]?id|customer[_\s-]?id|subscriber[_\s-]?id|ip[_\s-]?address|dob|birth)/i, reason: 'Personal identifier column' },
];

const EMAIL_VALUE_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_VALUE_REGEX = /^(?:\+?91[\s-]?)?[6-9]\d{9}$|^\+?\d[\d\s\-()]{8,16}$/;

export function detectPiiColumnReason(header: string): string | null {
  const normalized = header.trim();
  for (const rule of PII_HEADER_PATTERNS) {
    if (rule.regex.test(normalized)) {
      return rule.reason;
    }
  }
  return null;
}

export function detectPiiInValues(values: unknown[]): string | null {
  const sample = values
    .map((v) => (v == null ? '' : String(v).trim()))
    .filter(Boolean)
    .slice(0, 25);

  if (sample.length === 0) return null;

  let emailHits = 0;
  let phoneHits = 0;

  for (const val of sample) {
    if (EMAIL_VALUE_REGEX.test(val)) emailHits++;
    else if (PHONE_VALUE_REGEX.test(val) && !/^\d{4}-\d{2}-\d{2}$/.test(val)) phoneHits++;
  }

  if (emailHits / sample.length >= 0.4) {
    return 'Detected email addresses inside cell values';
  }
  if (phoneHits / sample.length >= 0.5) {
    return 'Detected phone numbers inside cell values';
  }
  return null;
}

/**
 * Strips all detected PII columns from parsed CSV rows BEFORE anything is saved or shown.
 */
export function scrubPiiRows(
  rows: Record<string, string | number | null | undefined>[],
  headers: string[]
): {
  cleanRows: Record<string, string | number | null | undefined>[];
  cleanHeaders: string[];
  report: PiiScrubResult;
} {
  const removedColumns: string[] = [];
  const keptColumns: string[] = [];
  const patternsMatched: { column: string; reason: string }[] = [];

  for (const header of headers) {
    const headerReason = detectPiiColumnReason(header);
    if (headerReason) {
      removedColumns.push(header);
      patternsMatched.push({ column: header, reason: headerReason });
      continue;
    }

    const colValues = rows.map((r) => r[header]);
    const valueReason = detectPiiInValues(colValues);
    if (valueReason) {
      removedColumns.push(header);
      patternsMatched.push({ column: header, reason: valueReason });
      continue;
    }

    keptColumns.push(header);
  }

  const cleanRows = rows.map((row) => {
    const next: Record<string, string | number | null | undefined> = {};
    for (const col of keptColumns) {
      next[col] = row[col];
    }
    return next;
  });

  return {
    cleanRows,
    cleanHeaders: keptColumns,
    report: {
      removedColumns,
      keptColumns,
      rowsProcessed: rows.length,
      patternsMatched,
    },
  };
}
