import { Campaign, MetricRecord, PlatformId, UploadLog } from '../types';

/**
 * Deterministic demo/seed data generator (clearly labelled "Demo data" in the UI).
 * Generates 90 days of realistic conservation communications records across all 8 silos
 * without any personal donor PII.
 */

function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function isoDaysAgo(daysAgo: number): string {
  const dt = new Date();
  dt.setHours(12, 0, 0, 0);
  dt.setDate(dt.getDate() - daysAgo);
  return dt.toISOString().slice(0, 10);
}

export const DEMO_CAMPAIGNS: Campaign[] = [
  {
    id: 'camp-wild-seve',
    name: 'Wild Seve Relief Drive',
    program: 'Wild Seve',
    status: 'active',
    startDate: isoDaysAgo(70),
    endDate: isoDaysAgo(-10),
    targetInr: 450000,
    raisedInr: 368500,
    spendInr: 22000,
    reach: 184000,
    clicks: 6420,
    donations: 194,
    topChannel: 'instagram',
    source_type: 'demo',
    updated_at: new Date(Date.now() - 4 * 86400000).toISOString(),
  },
  {
    id: 'camp-wild-shaale',
    name: 'Wild Shaale School Fund',
    program: 'Wild Shaale',
    status: 'active',
    startDate: isoDaysAgo(55),
    endDate: isoDaysAgo(-25),
    targetInr: 300000,
    raisedInr: 241200,
    spendInr: 14500,
    reach: 126500,
    clicks: 4210,
    donations: 132,
    topChannel: 'flodesk',
    source_type: 'demo',
    updated_at: new Date(Date.now() - 6 * 86400000).toISOString(),
  },
  {
    id: 'camp-wild-surakshe',
    name: 'Wild Surakshe Coexistence',
    program: 'Wild Surakshe',
    status: 'completed',
    startDate: isoDaysAgo(88),
    endDate: isoDaysAgo(20),
    targetInr: 250000,
    raisedInr: 267800,
    spendInr: 11000,
    reach: 149200,
    clicks: 5180,
    donations: 158,
    topChannel: 'youtube',
    source_type: 'demo',
    updated_at: new Date(Date.now() - 20 * 86400000).toISOString(),
  },
  {
    id: 'camp-monsoon-research',
    name: 'Monsoon Field Research',
    program: 'Doctoral Program',
    status: 'active',
    startDate: isoDaysAgo(40),
    endDate: isoDaysAgo(-15),
    targetInr: 200000,
    raisedInr: 134900,
    spendInr: 8500,
    reach: 94300,
    clicks: 3110,
    donations: 76,
    topChannel: 'linkedin',
    source_type: 'demo',
    updated_at: new Date(Date.now() - 9 * 86400000).toISOString(),
  },
];

export function generateDemoRecords(): {
  records: MetricRecord[];
  campaigns: Campaign[];
  lastUpdatedByPlatform: Record<PlatformId, string>;
  uploadLogs: UploadLog[];
} {
  const rand = seededRandom(20261231);
  const records: MetricRecord[] = [];
  const campaignNames = DEMO_CAMPAIGNS.map((c) => c.name);

  // Realistic mixed freshness timestamps so source badges & stale warnings demonstrate honestly:
  // Live feeds = updated today; Flodesk = 41 days old (triggers stale >35d warning!);
  // Instagram = 12d, LinkedIn = 18d, Razorpay = 5d, Campaigns = 6d
  const lastUpdatedByPlatform: Record<PlatformId, string> = {
    ga4: new Date(Date.now() - 2 * 3600000).toISOString(),
    search_console: new Date(Date.now() - 6 * 3600000).toISOString(),
    youtube: new Date(Date.now() - 4 * 3600000).toISOString(),
    instagram: new Date(Date.now() - 12 * 86400000).toISOString(),
    linkedin: new Date(Date.now() - 18 * 86400000).toISOString(),
    flodesk: new Date(Date.now() - 41 * 86400000).toISOString(), // intentionally stale demo example
    razorpay: new Date(Date.now() - 5 * 86400000).toISOString(),
    campaigns: new Date(Date.now() - 6 * 86400000).toISOString(),
  };

  for (let d = 89; d >= 0; d--) {
    const date = isoDaysAgo(d);
    const camp = campaignNames[d % campaignNames.length];
    const dow = new Date(date).getDay();
    const weekendBoost = dow === 0 || dow === 6 ? 1.18 : 1.0;

    // Subtle recent dip in donations over last 7 days to demonstrate WoW alert honestly
    const donationDip = d < 7 ? 0.72 : 1.0;
    const push = (platform: PlatformId, metric: string, value: number, source_type: 'demo' = 'demo') => {
      records.push({
        id: `demo-${platform}-${date}-${metric}`,
        date,
        platform,
        metric,
        value: Math.round(value * 100) / 100,
        campaign: camp,
        source_type,
        updated_at: lastUpdatedByPlatform[platform],
      });
    };

    // GA4
    const sessions = (340 + rand() * 190) * weekendBoost;
    push('ga4', 'sessions', Math.round(sessions));
    push('ga4', 'users', Math.round(sessions * (0.76 + rand() * 0.08)));
    push('ga4', 'pageviews', Math.round(sessions * (2.3 + rand() * 0.6)));
    push('ga4', 'bounce_rate', 36 + rand() * 14);
    push('ga4', 'avg_session_duration', 115 + rand() * 75);

    // Search Console
    const gscImp = 2600 + rand() * 1400;
    const gscClicks = Math.round(gscImp * (0.042 + rand() * 0.022));
    push('search_console', 'impressions', Math.round(gscImp));
    push('search_console', 'clicks', gscClicks);
    push('search_console', 'ctr', (gscClicks / gscImp) * 100);
    push('search_console', 'avg_position', 8.5 + rand() * 4.5);

    // YouTube
    const ytViews = (480 + rand() * 420) * weekendBoost;
    push('youtube', 'views', Math.round(ytViews));
    push('youtube', 'watch_time_hours', ytViews * (0.048 + rand() * 0.02));
    push('youtube', 'subscribers_gained', Math.round(6 + rand() * 18));
    push('youtube', 'impressions', Math.round(ytViews * 6.2));
    push('youtube', 'clicks', Math.round(ytViews * 0.032));

    // Instagram
    const igReach = (2100 + rand() * 1700) * weekendBoost;
    push('instagram', 'followers', 41800 + (89 - d) * 19 + Math.round(rand() * 14));
    push('instagram', 'reach', Math.round(igReach));
    push('instagram', 'engagement_rate', 3.4 + rand() * 3.1 + (dow === 3 || dow === 5 ? 1.2 : 0));
    push('instagram', 'clicks', Math.round(igReach * (0.018 + rand() * 0.012)));

    // LinkedIn
    const liImp = 1100 + rand() * 850;
    push('linkedin', 'followers', 18200 + (89 - d) * 11 + Math.round(rand() * 8));
    push('linkedin', 'impressions', Math.round(liImp));
    push('linkedin', 'engagement_rate', 2.6 + rand() * 2.4 + (dow === 2 || dow === 4 ? 1.1 : 0));
    push('linkedin', 'clicks', Math.round(liImp * (0.024 + rand() * 0.014)));

    // Flodesk (bi-weekly newsletter sends, plus gentle open-rate decline demo)
    if (d % 7 === 1) {
      const subs = 11400 + Math.round((89 - d) * 9);
      const openRate = d < 35 ? 31.2 + rand() * 3.0 : 38.6 + rand() * 3.2;
      const clickRate = d < 35 ? 3.1 + rand() * 0.8 : 4.4 + rand() * 1.1;
      push('flodesk', 'subscribers', subs);
      push('flodesk', 'open_rate', openRate);
      push('flodesk', 'click_rate', clickRate);
      push('flodesk', 'unsubscribes', Math.round(8 + rand() * 14));
      push('flodesk', 'clicks', Math.round(subs * (clickRate / 100)));
    }

    // Razorpay (daily aggregates, zero PII)
    const donCount = Math.max(1, Math.round((5 + rand() * 6) * donationDip * weekendBoost));
    const avgAmt = 1450 + rand() * 1100;
    push('razorpay', 'gross_amount', Math.round(donCount * avgAmt));
    push('razorpay', 'donation_count', donCount);
    push('razorpay', 'donor_count', Math.max(1, donCount - (rand() > 0.72 ? 1 : 0)));
    push('razorpay', 'recurring_retention', 84 + rand() * 7);
    push('razorpay', 'payment_success_rate', 92.5 + rand() * 5.2);
  }

  const uploadLogs: UploadLog[] = [
    {
      id: 'demo-log-1',
      timestamp: lastUpdatedByPlatform.razorpay,
      platform: 'razorpay',
      filename: 'razorpay-monthly-demo-sanitized.csv',
      rowsImported: 90,
      rowsSkipped: 0,
      piiRemovedCount: 4,
      piiRemovedColumns: ['donor_name', 'email', 'phone', 'billing_address'],
      mappedColumns: { gross_amount: 'Amount (INR)' },
      sourceLabel: 'CSV Upload',
      uploadedBy: 'Demo Seed',
      status: 'success',
      notes: 'Demo seed log illustrating automatic PII scrub of 4 sensitive columns.',
    },
    {
      id: 'demo-log-2',
      timestamp: lastUpdatedByPlatform.flodesk,
      platform: 'flodesk',
      filename: 'flodesk-newsletter-demo.csv',
      rowsImported: 13,
      rowsSkipped: 0,
      piiRemovedCount: 2,
      piiRemovedColumns: ['subscriber_email', 'first_name'],
      mappedColumns: {},
      sourceLabel: 'CSV Upload',
      uploadedBy: 'Demo Seed',
      status: 'warning',
      notes: 'Demo seed log intentionally dated 41 days ago to illustrate stale warning badge.',
    },
  ];

  return {
    records,
    campaigns: DEMO_CAMPAIGNS,
    lastUpdatedByPlatform,
    uploadLogs,
  };
}
