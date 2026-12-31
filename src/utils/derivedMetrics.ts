import { Alert, AlertThresholds, Campaign, MetricRecord, PlatformId } from '../types';
import { PLATFORMS } from '../data/platforms';

export function sumMetric(
  records: MetricRecord[],
  platform: PlatformId | 'all',
  metric: string
): number {
  let total = 0;
  for (const r of records) {
    if ((platform === 'all' || r.platform === platform) && r.metric === metric) {
      total += r.value;
    }
  }
  return total;
}

export function avgMetric(
  records: MetricRecord[],
  platform: PlatformId | 'all',
  metric: string
): number {
  let total = 0;
  let count = 0;
  for (const r of records) {
    if ((platform === 'all' || r.platform === platform) && r.metric === metric) {
      total += r.value;
      count++;
    }
  }
  return count > 0 ? total / count : 0;
}

export function latestMetric(
  records: MetricRecord[],
  platform: PlatformId,
  metric: string
): number {
  let latestDate = '';
  let latestVal = 0;
  for (const r of records) {
    if (r.platform === platform && r.metric === metric) {
      if (r.date >= latestDate) {
        latestDate = r.date;
        latestVal = r.value;
      }
    }
  }
  return latestVal;
}

export function calcDeltaPercent(current: number, previous: number): number | null {
  if (!Number.isFinite(previous) || previous === 0) return null;
  return ((current - previous) / Math.abs(previous)) * 100;
}

export interface DerivedFunnelMetrics {
  totalReach: number;
  totalClicks: number;
  totalDonations: number;
  grossDonationsInr: number;
  averageDonationInr: number;
  clickToDonationConversion: number;
  donorAcquisitionCostProxy: number;
  donorGrowthRate: number | null;
  topChannelByYield: { platform: PlatformId; amountInr: number } | null;
}

export function computeDerivedMetrics(
  currentRecords: MetricRecord[],
  previousRecords: MetricRecord[],
  campaigns: Campaign[]
): DerivedFunnelMetrics {
  const igReach = sumMetric(currentRecords, 'instagram', 'reach');
  const liImp = sumMetric(currentRecords, 'linkedin', 'impressions');
  const gscImp = sumMetric(currentRecords, 'search_console', 'impressions');
  const ytViews = sumMetric(currentRecords, 'youtube', 'views');
  const totalReach = igReach + liImp + gscImp + ytViews;

  const totalClicks =
    sumMetric(currentRecords, 'search_console', 'clicks') +
    sumMetric(currentRecords, 'instagram', 'clicks') +
    sumMetric(currentRecords, 'linkedin', 'clicks') +
    sumMetric(currentRecords, 'youtube', 'clicks') +
    sumMetric(currentRecords, 'flodesk', 'clicks');

  const totalDonations = sumMetric(currentRecords, 'razorpay', 'donation_count');
  const grossDonationsInr = sumMetric(currentRecords, 'razorpay', 'gross_amount');
  const averageDonationInr = totalDonations > 0 ? grossDonationsInr / totalDonations : 0;

  const clickToDonationConversion =
    totalClicks > 0 ? (totalDonations / totalClicks) * 100 : 0;

  const totalSpend = campaigns.reduce((acc, c) => acc + c.spendInr, 0);
  const donorAcquisitionCostProxy = totalDonations > 0 ? totalSpend / totalDonations : 0;

  const curDonors = sumMetric(currentRecords, 'razorpay', 'donor_count');
  const prevDonors = sumMetric(previousRecords, 'razorpay', 'donor_count');
  const donorGrowthRate = calcDeltaPercent(curDonors, prevDonors);

  // Top channel by donation yield from campaigns attribution
  const channelTotals = new Map<PlatformId, number>();
  for (const c of campaigns) {
    channelTotals.set(c.topChannel, (channelTotals.get(c.topChannel) || 0) + c.raisedInr);
  }
  let topChannelByYield: { platform: PlatformId; amountInr: number } | null = null;
  for (const [platform, amountInr] of channelTotals.entries()) {
    if (!topChannelByYield || amountInr > topChannelByYield.amountInr) {
      topChannelByYield = { platform, amountInr };
    }
  }

  return {
    totalReach,
    totalClicks,
    totalDonations,
    grossDonationsInr,
    averageDonationInr,
    clickToDonationConversion,
    donorAcquisitionCostProxy,
    donorGrowthRate,
    topChannelByYield,
  };
}

export function getDaysSince(isoTimestamp?: string): number | null {
  if (!isoTimestamp) return null;
  const dt = new Date(isoTimestamp);
  if (Number.isNaN(dt.getTime())) return null;
  const diffMs = Date.now() - dt.getTime();
  return Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));
}

/**
 * Rule-based Alerts Engine.
 * Evaluates stale manual data, donation drops, email open-rate declines, and payment success rate.
 */
export function generateAlerts(
  records: MetricRecord[],
  lastUpdatedByPlatform: Partial<Record<PlatformId, string>>,
  thresholds: AlertThresholds
): Alert[] {
  const alerts: Alert[] = [];
  const nowIso = new Date().toISOString();

  // 1. Stale manual CSV source check
  for (const p of PLATFORMS) {
    if (p.connectionType !== 'manual_csv') continue;
    const lastUp = lastUpdatedByPlatform[p.id];
    const days = getDaysSince(lastUp);
    if (days !== null && days > thresholds.staleManualDays) {
      alerts.push({
        id: `alert-stale-${p.id}`,
        severity: days > thresholds.staleManualDays * 1.5 ? 'critical' : 'warning',
        category: 'freshness',
        title: `${p.shortName} manual data is ${days} days old`,
        description: `Last manual CSV upload was ${days} days ago, exceeding your configured stale threshold of ${thresholds.staleManualDays} days.`,
        recommendation: `Open the Data Upload Center and upload the latest sanitized ${p.shortName} CSV export.`,
        platform: p.id,
        createdAt: nowIso,
        metricValue: `${days} days`,
        threshold: `${thresholds.staleManualDays} days`,
      });
    } else if (days === null) {
      alerts.push({
        id: `alert-missing-${p.id}`,
        severity: 'info',
        category: 'freshness',
        title: `No uploaded data yet for ${p.shortName}`,
        description: `${p.name} relies on manual CSV uploads and has no records imported in the live store.`,
        recommendation: `Download the ${p.shortName} CSV template and import your latest report.`,
        platform: p.id,
        createdAt: nowIso,
      });
    }
  }

  // Sort unique dates present in records
  const sortedDates = Array.from(new Set(records.map((r) => r.date))).sort();
  if (sortedDates.length >= 14) {
    const recentDates = new Set(sortedDates.slice(-7));
    const prevDates = new Set(sortedDates.slice(-14, -7));

    const recentDon = sumMetric(
      records.filter((r) => recentDates.has(r.date)),
      'razorpay',
      'gross_amount'
    );
    const prevDon = sumMetric(
      records.filter((r) => prevDates.has(r.date)),
      'razorpay',
      'gross_amount'
    );
    const donDelta = calcDeltaPercent(recentDon, prevDon);
    if (donDelta !== null && donDelta <= -thresholds.donationDropPercent) {
      alerts.push({
        id: 'alert-donations-drop-wow',
        severity: donDelta <= -thresholds.donationDropPercent * 1.5 ? 'critical' : 'warning',
        category: 'donations',
        title: `Donations dropped ${Math.abs(donDelta).toFixed(1)}% week-over-week`,
        description: `Razorpay gross donations fell from ₹${Math.round(prevDon).toLocaleString('en-IN')} to ₹${Math.round(recentDon).toLocaleString('en-IN')} over the last 7 recorded days.`,
        recommendation: 'Review active fundraising campaign links, payment gateway drop-offs, and recent outreach cadence immediately.',
        platform: 'razorpay',
        createdAt: nowIso,
        metricValue: `${donDelta.toFixed(1)}%`,
        threshold: `-${thresholds.donationDropPercent}%`,
      });
    }
  }

  // 2. Email open rate decline (last half vs first half of Flodesk records)
  const flodeskOpens = records
    .filter((r) => r.platform === 'flodesk' && r.metric === 'open_rate')
    .sort((a, b) => a.date.localeCompare(b.date));
  if (flodeskOpens.length >= 2) {
    const mid = Math.floor(flodeskOpens.length / 2);
    const earlierAvg =
      flodeskOpens.slice(0, mid).reduce((a, b) => a + b.value, 0) / mid;
    const recentAvg =
      flodeskOpens.slice(mid).reduce((a, b) => a + b.value, 0) /
      (flodeskOpens.length - mid);
    const diffPts = earlierAvg - recentAvg;
    if (diffPts >= thresholds.emailOpenDropPercent) {
      alerts.push({
        id: 'alert-email-open-decline',
        severity: diffPts >= thresholds.emailOpenDropPercent * 2 ? 'critical' : 'warning',
        category: 'email',
        title: `Flodesk email open rate declined ${diffPts.toFixed(1)} pts`,
        description: `Average open rate dropped from ${earlierAvg.toFixed(1)}% to ${recentAvg.toFixed(1)}%.`,
        recommendation: 'Test clearer subject lines, check send times, and prune inactive segments inside Flodesk.',
        platform: 'flodesk',
        createdAt: nowIso,
        metricValue: `${recentAvg.toFixed(1)}%`,
        threshold: `≤ ${thresholds.emailOpenDropPercent} pt drop`,
      });
    }
  }

  // 3. Payment success rate threshold
  const paySuccess = avgMetric(records, 'razorpay', 'payment_success_rate');
  if (paySuccess > 0 && paySuccess < thresholds.minPaymentSuccessRate) {
    alerts.push({
      id: 'alert-payment-success',
      severity: 'critical',
      category: 'payments',
      title: `Payment success rate below ${thresholds.minPaymentSuccessRate}%`,
      description: `Razorpay average payment success rate is ${paySuccess.toFixed(1)}%, below the target threshold of ${thresholds.minPaymentSuccessRate}%.`,
      recommendation: 'Verify UPI/card checkout flows and check Razorpay settlement failure reasons (without exporting PII).',
      platform: 'razorpay',
      createdAt: nowIso,
      metricValue: `${paySuccess.toFixed(1)}%`,
      threshold: `${thresholds.minPaymentSuccessRate}%`,
    });
  }

  return alerts;
}
