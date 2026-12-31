import { describe, expect, it } from 'vitest';
import { scrubPiiRows, detectPiiColumnReason } from './piiScrubber';

describe('piiScrubber', () => {
  it('detects common donor and subscriber PII header names', () => {
    expect(detectPiiColumnReason('donor_name')).not.toBeNull();
    expect(detectPiiColumnReason('Email')).not.toBeNull();
    expect(detectPiiColumnReason('phone_number')).not.toBeNull();
    expect(detectPiiColumnReason('billing_address')).not.toBeNull();
    expect(detectPiiColumnReason('PAN')).not.toBeNull();
    expect(detectPiiColumnReason('gross_amount')).toBeNull();
    expect(detectPiiColumnReason('donation_count')).toBeNull();
  });

  it('drops PII columns from Razorpay rows before storage', () => {
    const rows = [
      {
        date: '2026-12-01',
        gross_amount: 15000,
        donor_name: 'Fake Person',
        email: 'fake@example.invalid',
        phone: '+919800000001',
        billing_address: 'Bengaluru',
      },
    ];
    const headers = Object.keys(rows[0]);
    const { cleanRows, cleanHeaders, report } = scrubPiiRows(rows, headers);

    expect(report.removedColumns).toEqual([
      'donor_name',
      'email',
      'phone',
      'billing_address',
    ]);
    expect(cleanHeaders).toEqual(['date', 'gross_amount']);
    expect(cleanRows[0]).toEqual({ date: '2026-12-01', gross_amount: 15000 });
    expect('email' in cleanRows[0]).toBe(false);
    expect('phone' in cleanRows[0]).toBe(false);
  });

  it('detects email addresses hidden under an innocuous column header', () => {
    const rows = [
      { date: '2026-12-01', col_x: 'alice@example.invalid', sessions: 120 },
      { date: '2026-12-02', col_x: 'bob@example.invalid', sessions: 135 },
    ];
    const { cleanHeaders, report } = scrubPiiRows(rows, ['date', 'col_x', 'sessions']);
    expect(report.removedColumns).toContain('col_x');
    expect(cleanHeaders).toEqual(['date', 'sessions']);
  });
});
