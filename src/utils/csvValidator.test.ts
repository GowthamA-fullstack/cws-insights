import { describe, expect, it } from 'vitest';
import {
  convertRowsToMetricRecords,
  parseDateToIso,
  parseNumericValue,
  validateCsvHeaders,
} from './csvValidator';
import { PLATFORM_MAP } from '../data/platforms';

describe('csvValidator', () => {
  it('detects schema drift when Razorpay renames gross_amount to Amount (INR)', () => {
    const headers = ['date', 'Amount (INR)', 'donation_count'];
    const result = validateCsvHeaders(headers, PLATFORM_MAP.razorpay);

    expect(result.isValid).toBe(false);
    expect(result.missingRequired).toHaveLength(1);
    expect(result.missingRequired[0].expectedColumn).toBe('gross_amount');
    expect(result.missingRequired[0].suggestedSourceColumn).toBe('Amount (INR)');
    expect(result.plainLanguageErrors[0]).toContain("renamed to 'Amount (INR)'");
  });

  it('passes validation when all required columns match', () => {
    const headers = ['date', 'sessions', 'users', 'pageviews'];
    const result = validateCsvHeaders(headers, PLATFORM_MAP.ga4);

    expect(result.isValid).toBe(true);
    expect(result.missingRequired).toHaveLength(0);
    expect(result.matchedMap.sessions).toBe('sessions');
  });

  it('parses DD/MM/YYYY and numeric currency strings safely', () => {
    expect(parseDateToIso('05/12/2026')).toBe('2026-12-05');
    expect(parseDateToIso('2026-12-05')).toBe('2026-12-05');
    expect(parseDateToIso('')).toBeNull();
    expect(parseNumericValue('₹18,500.50')).toBe(18500.5);
    expect(parseNumericValue('42.3%')).toBe(42.3);
    expect(parseNumericValue('not-a-num')).toBeNull();
  });

  it('converts mapped rows into normalised staging MetricRecords', () => {
    const rows = [
      { date: '2026-12-01', 'Amount (INR)': '12,000', donation_count: '6', campaign: 'Wild Seve' },
      { date: '', 'Amount (INR)': '500', donation_count: '1' },
    ];
    const { records, skippedRows } = convertRowsToMetricRecords(rows, 'razorpay', {
      date: 'date',
      gross_amount: 'Amount (INR)',
      donation_count: 'donation_count',
      campaign: 'campaign',
    });

    expect(skippedRows).toBe(1);
    expect(records).toHaveLength(2);
    expect(records.find((r) => r.metric === 'gross_amount')?.value).toBe(12000);
    expect(records.find((r) => r.metric === 'donation_count')?.value).toBe(6);
  });
});
