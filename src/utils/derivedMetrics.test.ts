import { describe, expect, it } from 'vitest';
import {
  calcDeltaPercent,
  computeDerivedMetrics,
  generateAlerts,
} from './derivedMetrics';
import { Campaign, MetricRecord } from '../types';

const now = new Date().toISOString();

const makeRec = (
  date: string,
  platform: MetricRecord['platform'],
  metric: string,
  value: number
): MetricRecord => ({
  id: `${platform}-${date}-${metric}`,
  date,
  platform,
  metric,
  value,
  source_type: 'manual_csv',
  updated_at: now,
});

describe('derivedMetrics', () => {
  it('calculates delta percentage safely including zero-baseline guard', () => {
    expect(calcDeltaPercent(120, 100)).toBeCloseTo(20);
    expect(calcDeltaPercent(80, 100)).toBeCloseTo(-20);
    expect(calcDeltaPercent(50, 0)).toBeNull();
  });

  it('computes funnel conversion, average donation, DAC proxy, and top yield channel', () => {
    const current: MetricRecord[] = [
      makeRec('2026-12-01', 'instagram', 'reach', 10000),
      makeRec('2026-12-01', 'instagram', 'clicks', 200),
      makeRec('2026-12-01', 'search_console', 'clicks', 300),
      makeRec('2026-12-01', 'razorpay', 'gross_amount', 50000),
      makeRec('2026-12-01', 'razorpay', 'donation_count', 25),
      makeRec('2026-12-01', 'razorpay', 'donor_count', 22),
    ];
    const previous: MetricRecord[] = [
      makeRec('2026-11-01', 'razorpay', 'donor_count', 20),
    ];
    const campaigns: Campaign[] = [
      {
        id: 'c1',
        name: 'Wild Seve',
        program: 'Wild Seve',
        status: 'active',
        startDate: '2026-11-01',
        endDate: '2026-12-31',
        targetInr: 100000,
        raisedInr: 50000,
        spendInr: 5000,
        reach: 10000,
        clicks: 500,
        donations: 25,
        topChannel: 'instagram',
        source_type: 'manual_csv',
        updated_at: now,
      },
    ];

    const derived = computeDerivedMetrics(current, previous, campaigns);
    expect(derived.totalClicks).toBe(500);
    expect(derived.totalDonations).toBe(25);
    expect(derived.averageDonationInr).toBe(2000);
    expect(derived.clickToDonationConversion).toBeCloseTo(5);
    expect(derived.donorAcquisitionCostProxy).toBe(200);
    expect(derived.donorGrowthRate).toBeCloseTo(10);
    expect(derived.topChannelByYield?.platform).toBe('instagram');
  });

  it('triggers stale manual data alert when updated > threshold days ago', () => {
    const fortyDaysAgo = new Date(Date.now() - 40 * 86400000).toISOString();
    const alerts = generateAlerts(
      [],
      { flodesk: fortyDaysAgo, instagram: now, linkedin: now, razorpay: now, campaigns: now },
      { staleManualDays: 35, donationDropPercent: 15, emailOpenDropPercent: 4, minPaymentSuccessRate: 93 }
    );
    expect(alerts.some((a) => a.id === 'alert-stale-flodesk')).toBe(true);
    expect(alerts.some((a) => a.id === 'alert-stale-instagram')).toBe(false);
  });
});
