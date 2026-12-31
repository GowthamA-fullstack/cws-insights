import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpDown,
  Download,
  Printer,
  UploadCloud,
} from 'lucide-react';
import { useData } from '../contexts/DataContext';
import { PageHeader } from '../components/common/PageHeader';
import { GlobalFilterBar } from '../components/common/GlobalFilterBar';
import { KpiCard } from '../components/common/KpiCard';
import { EmptyState } from '../components/common/EmptyState';
import { SkeletonCard } from '../components/common/Skeleton';
import { SourceBadge } from '../components/common/SourceBadge';
import { ChartCard } from '../components/charts/ChartCard';
import { EngagementHeatmap } from '../components/charts/EngagementHeatmap';
import { CHART_COLORS, PLATFORMS, getPlatformName } from '../data/platforms';
import {
  avgMetric,
  calcDeltaPercent,
  computeDerivedMetrics,
  getDaysSince,
  sumMetric,
} from '../utils/derivedMetrics';
import { formatCurrencyInr, formatDate, formatNumber } from '../utils/format';
import { exportRecordsToCsv } from '../utils/exportUtils';

type SortKey = 'name' | 'raisedInr' | 'reach' | 'donations' | 'spendInr';

export const DashboardOverviewPage: React.FC = () => {
  const {
    loading,
    filteredRecords,
    previousRecords,
    campaigns,
    alerts,
    lastUpdatedByPlatform,
    settings,
    filters,
  } = useData();

  const [sortKey, setSortKey] = useState<SortKey>('raisedInr');
  const [sortAsc, setSortAsc] = useState(false);

  const showDelta = filters.comparePrevious && previousRecords.length > 0;

  const derived = useMemo(
    () => computeDerivedMetrics(filteredRecords, previousRecords, campaigns),
    [filteredRecords, previousRecords, campaigns]
  );

  // Sparkline series by date
  const buildSparkline = (platform: string, metric: string) => {
    const map = new Map<string, number>();
    for (const r of filteredRecords) {
      if (r.platform === platform && r.metric === metric) {
        map.set(r.date, (map.get(r.date) || 0) + r.value);
      }
    }
    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([, v]) => v);
  };

  // Multi-series daily trend data
  const trendData = useMemo(() => {
    const map = new Map<string, { date: string; sessions: number; donations: number; reachIg: number; reachLi: number; ytViews: number; gscImp: number }>();
    for (const r of filteredRecords) {
      if (!map.has(r.date)) {
        map.set(r.date, {
          date: r.date.slice(5),
          sessions: 0,
          donations: 0,
          reachIg: 0,
          reachLi: 0,
          ytViews: 0,
          gscImp: 0,
        });
      }
      const row = map.get(r.date)!;
      if (r.platform === 'ga4' && r.metric === 'sessions') row.sessions += r.value;
      if (r.platform === 'razorpay' && r.metric === 'gross_amount') row.donations += r.value;
      if (r.platform === 'instagram' && r.metric === 'reach') row.reachIg += r.value;
      if (r.platform === 'linkedin' && r.metric === 'impressions') row.reachLi += r.value;
      if (r.platform === 'youtube' && r.metric === 'views') row.ytViews += r.value;
      if (r.platform === 'search_console' && r.metric === 'impressions') row.gscImp += r.value;
    }
    return Array.from(map.values());
  }, [filteredRecords]);

  // Channel comparison bar chart (normalized clicks & reach)
  const channelComparison = useMemo(() => {
    return [
      {
        channel: 'Search',
        clicks: sumMetric(filteredRecords, 'search_console', 'clicks'),
        reach: Math.round(sumMetric(filteredRecords, 'search_console', 'impressions') / 10),
      },
      {
        channel: 'Instagram',
        clicks: sumMetric(filteredRecords, 'instagram', 'clicks'),
        reach: Math.round(sumMetric(filteredRecords, 'instagram', 'reach') / 10),
      },
      {
        channel: 'LinkedIn',
        clicks: sumMetric(filteredRecords, 'linkedin', 'clicks'),
        reach: Math.round(sumMetric(filteredRecords, 'linkedin', 'impressions') / 10),
      },
      {
        channel: 'YouTube',
        clicks: sumMetric(filteredRecords, 'youtube', 'clicks'),
        reach: Math.round(sumMetric(filteredRecords, 'youtube', 'views') / 10),
      },
      {
        channel: 'Flodesk',
        clicks: sumMetric(filteredRecords, 'flodesk', 'clicks'),
        reach: Math.round(sumMetric(filteredRecords, 'flodesk', 'subscribers') / 10),
      },
    ];
  }, [filteredRecords]);

  // Donut: Donation share by attributed channel
  const donationShare = useMemo(() => {
    const totals = new Map<string, number>();
    for (const c of campaigns) {
      const label = getPlatformName(c.topChannel);
      totals.set(label, (totals.get(label) || 0) + c.raisedInr);
    }
    return Array.from(totals.entries()).map(([name, value]) => ({ name, value }));
  }, [campaigns]);

  // Sorted campaign table
  const sortedCampaigns = useMemo(() => {
    return [...campaigns].sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      if (typeof av === 'string' && typeof bv === 'string') {
        return sortAsc ? av.localeCompare(bv) : bv.localeCompare(av);
      }
      return sortAsc ? Number(av) - Number(bv) : Number(bv) - Number(av);
    });
  }, [campaigns, sortKey, sortAsc]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortAsc(!sortAsc);
    else {
      setSortKey(key);
      setSortAsc(false);
    }
  };

  const pieColors = [
    CHART_COLORS.forest,
    CHART_COLORS.amber,
    CHART_COLORS.sky,
    CHART_COLORS.emerald,
    CHART_COLORS.terracotta,
  ];

  // KPI metrics
  const sessions = sumMetric(filteredRecords, 'ga4', 'sessions');
  const prevSessions = sumMetric(previousRecords, 'ga4', 'sessions');
  const gscClicks = sumMetric(filteredRecords, 'search_console', 'clicks');
  const prevGscClicks = sumMetric(previousRecords, 'search_console', 'clicks');
  const ytViews = sumMetric(filteredRecords, 'youtube', 'views');
  const prevYtViews = sumMetric(previousRecords, 'youtube', 'views');
  const igReach = sumMetric(filteredRecords, 'instagram', 'reach');
  const prevIgReach = sumMetric(previousRecords, 'instagram', 'reach');
  const openRate = avgMetric(filteredRecords, 'flodesk', 'open_rate');
  const prevOpenRate = avgMetric(previousRecords, 'flodesk', 'open_rate');
  const grossDonations = sumMetric(filteredRecords, 'razorpay', 'gross_amount');
  const prevGrossDonations = sumMetric(previousRecords, 'razorpay', 'gross_amount');

  const activeAlerts = alerts.filter((a) => !a.dismissed).slice(0, 4);

  if (loading) {
    return (
      <div className="space-y-4">
        <SkeletonCard className="h-16" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Dashboard Overview"
        subtitle="Unified communications & fundraising view across all 8 CWS silos."
        badge={
          <span
            className={`badge ${
              settings.dataMode === 'demo'
                ? 'bg-amberwarm-100 text-amberwarm-800 dark:bg-amberwarm-900/40 dark:text-amberwarm-200'
                : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200'
            }`}
          >
            {settings.dataMode === 'demo' ? 'Demo data (seeded)' : 'Live uploaded data'}
          </span>
        }
        actions={
          <>
            <button
              onClick={() => exportRecordsToCsv(filteredRecords, 'cws-dashboard-export.csv')}
              className="btn-secondary text-xs py-2"
            >
              <Download className="w-3.5 h-3.5" /> Export CSV
            </button>
            <Link to="/report" className="btn-secondary text-xs py-2">
              <Printer className="w-3.5 h-3.5" /> Monthly Report
            </Link>
            <Link to="/upload" className="btn-primary text-xs py-2">
              <UploadCloud className="w-3.5 h-3.5" /> Upload CSV
            </Link>
          </>
        }
      />

      <GlobalFilterBar />

      {filteredRecords.length === 0 ? (
        <EmptyState
          title="No uploaded data matches this filter yet"
          description="You are viewing Uploaded Data mode. Drag a CSV export into the Data Upload Center, or switch the filter toggle back to Demo data to explore the dashboard."
        />
      ) : (
        <div className="space-y-6">
          {/* Primary KPI Cards */}
          <section aria-label="Key Performance Indicators">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              <KpiCard
                metricId="gross_amount"
                value={grossDonations}
                deltaPercent={showDelta ? calcDeltaPercent(grossDonations, prevGrossDonations) : null}
                sparkline={buildSparkline('razorpay', 'gross_amount')}
                platformId="razorpay"
              />
              <KpiCard
                metricId="sessions"
                value={sessions}
                deltaPercent={showDelta ? calcDeltaPercent(sessions, prevSessions) : null}
                sparkline={buildSparkline('ga4', 'sessions')}
                platformId="ga4"
              />
              <KpiCard
                metricId="clicks"
                value={gscClicks}
                deltaPercent={showDelta ? calcDeltaPercent(gscClicks, prevGscClicks) : null}
                sparkline={buildSparkline('search_console', 'clicks')}
                platformId="search_console"
              />
              <KpiCard
                metricId="reach"
                label="Instagram Reach"
                value={igReach}
                deltaPercent={showDelta ? calcDeltaPercent(igReach, prevIgReach) : null}
                sparkline={buildSparkline('instagram', 'reach')}
                platformId="instagram"
              />
              <KpiCard
                metricId="views"
                value={ytViews}
                deltaPercent={showDelta ? calcDeltaPercent(ytViews, prevYtViews) : null}
                sparkline={buildSparkline('youtube', 'views')}
                platformId="youtube"
              />
              <KpiCard
                metricId="open_rate"
                value={openRate}
                deltaPercent={showDelta ? calcDeltaPercent(openRate, prevOpenRate) : null}
                sparkline={buildSparkline('flodesk', 'open_rate')}
                platformId="flodesk"
              />
              <KpiCard
                metricId="click_to_donation_conversion"
                value={derived.clickToDonationConversion}
                subtitle={`${formatNumber(derived.totalDonations)} donations / ${formatNumber(derived.totalClicks, true)} clicks`}
              />
              <KpiCard
                metricId="average_donation"
                value={derived.averageDonationInr}
                subtitle={
                  derived.topChannelByYield
                    ? `Top yield: ${getPlatformName(derived.topChannelByYield.platform)}`
                    : 'No campaign attribution'
                }
              />
            </div>
          </section>

          {/* Funnel Derived Metrics Strip */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard
              metricId="donor_acquisition_cost_proxy"
              value={derived.donorAcquisitionCostProxy}
              subtitle="Campaign spend / donations"
            />
            <KpiCard
              metricId="donor_growth_rate"
              value={derived.donorGrowthRate ?? 0}
              unit="percent"
              subtitle={derived.donorGrowthRate === null ? 'Need prior period' : 'vs. previous period'}
            />
            <KpiCard
              metricId="top_channel_yield"
              value={
                derived.topChannelByYield
                  ? getPlatformName(derived.topChannelByYield.platform)
                  : 'N/A'
              }
              unit="text"
              subtitle={
                derived.topChannelByYield
                  ? formatCurrencyInr(derived.topChannelByYield.amountInr)
                  : 'Add campaign data'
              }
            />
            <div className="card p-4 flex flex-col justify-between">
              <p className="text-xs font-semibold uppercase tracking-wide text-forest-700 dark:text-earth-300">
                Conversion Funnel Summary
              </p>
              <div className="space-y-2 mt-2 text-xs">
                {[
                  { label: 'Total Reach', val: derived.totalReach, pct: 100, color: 'bg-forest-700' },
                  {
                    label: 'Clicks',
                    val: derived.totalClicks,
                    pct: derived.totalReach > 0 ? Math.min(100, Math.max(8, (derived.totalClicks / derived.totalReach) * 100 * 6)) : 0,
                    color: 'bg-amberwarm-500',
                  },
                  {
                    label: 'Donations',
                    val: derived.totalDonations,
                    pct: derived.totalClicks > 0 ? Math.min(100, Math.max(6, (derived.totalDonations / derived.totalClicks) * 100 * 8)) : 0,
                    color: 'bg-emerald-600',
                  },
                ].map((stage) => (
                  <div key={stage.label}>
                    <div className="flex justify-between font-medium mb-0.5">
                      <span>{stage.label}</span>
                      <span>{formatNumber(stage.val, true)}</span>
                    </div>
                    <div className="h-2 rounded-full bg-earth-100 dark:bg-forest-800 overflow-hidden">
                      <div className={`h-full rounded-full ${stage.color}`} style={{ width: `${stage.pct}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Trend & Stacked Area Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ChartCard
              title="Web Sessions & Donations Trend"
              subtitle="Daily GA4 sessions alongside Razorpay gross donation amounts (INR)"
              filename="cws-sessions-donations-trend.png"
              badge={<SourceBadge platformId="ga4" compact />}
            >
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendData} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e6dcc8" opacity={0.6} />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis yAxisId="left" tick={{ fontSize: 11 }} />
                  <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Line
                    yAxisId="left"
                    type="monotone"
                    dataKey="sessions"
                    name="GA4 Sessions"
                    stroke={CHART_COLORS.forest}
                    strokeWidth={2.5}
                    dot={false}
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="donations"
                    name="Donations (INR)"
                    stroke={CHART_COLORS.amber}
                    strokeWidth={2.5}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard
              title="Reach by Channel (Stacked Area)"
              subtitle="Combined organic reach/views across Search, Instagram, LinkedIn, and YouTube"
              filename="cws-reach-stacked-area.png"
            >
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e6dcc8" opacity={0.6} />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Area type="monotone" dataKey="gscImp" stackId="1" name="Search Imp." stroke={CHART_COLORS.sky} fill={CHART_COLORS.sky} fillOpacity={0.65} />
                  <Area type="monotone" dataKey="reachIg" stackId="1" name="Instagram Reach" stroke={CHART_COLORS.amber} fill={CHART_COLORS.amber} fillOpacity={0.75} />
                  <Area type="monotone" dataKey="reachLi" stackId="1" name="LinkedIn Imp." stroke={CHART_COLORS.emerald} fill={CHART_COLORS.emerald} fillOpacity={0.7} />
                  <Area type="monotone" dataKey="ytViews" stackId="1" name="YouTube Views" stroke={CHART_COLORS.terracotta} fill={CHART_COLORS.terracotta} fillOpacity={0.75} />
                </AreaChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>

          {/* Bar + Donut + Heatmap */}
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            <ChartCard
              title="Channel Comparison"
              subtitle="Clicks vs. Reach (scaled ÷10) across active outreach channels"
              filename="cws-channel-comparison.png"
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={channelComparison} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e6dcc8" opacity={0.6} />
                  <XAxis dataKey="channel" tick={{ fontSize: 10.5 }} interval={0} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar dataKey="clicks" name="Clicks" fill={CHART_COLORS.forest} radius={[6, 6, 0, 0]} />
                  <Bar dataKey="reach" name="Reach (÷10)" fill={CHART_COLORS.amber} radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard
              title="Donation Share by Channel"
              subtitle="Attributed INR raised per top campaign channel"
              filename="cws-donation-share-donut.png"
              badge={<SourceBadge platformId="razorpay" compact />}
            >
              {donationShare.length === 0 ? (
                <div className="h-full flex items-center justify-center text-xs text-earth-500">
                  No campaign attribution data yet.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={donationShare}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={56}
                      outerRadius={88}
                      paddingAngle={3}
                    >
                      {donationShare.map((_, idx) => (
                        <Cell key={idx} fill={pieColors[idx % pieColors.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(val: number) => formatCurrencyInr(val)} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </ChartCard>

            <ChartCard
              title="Engagement Heatmap"
              subtitle="Social posting day vs. engagement rate (IG & LinkedIn)"
              heightClass="min-h-[18rem]"
              hideExport
              badge={<SourceBadge platformId="instagram" compact />}
            >
              <EngagementHeatmap records={filteredRecords} />
            </ChartCard>
          </div>

          {/* Campaign Performance Sortable Table */}
          <div className="card p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="text-base font-bold font-display text-forest-950 dark:text-earth-50">
                  Campaign Performance
                </h2>
                <p className="text-xs text-forest-700 dark:text-earth-400">
                  Click column headers to sort. Values reflect {settings.dataMode === 'demo' ? 'seeded demo drives' : 'uploaded campaigns'}.
                </p>
              </div>
              <Link to="/channels/campaigns" className="text-xs font-semibold text-forest-800 dark:text-amberwarm-400 inline-flex items-center gap-1 hover:underline">
                View all campaigns <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            {sortedCampaigns.length === 0 ? (
              <EmptyState compact title="No campaigns recorded yet" description="Upload a Campaigns CSV to track cross-channel fundraising drives." />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead>
                    <tr className="border-b border-earth-200 dark:border-forest-800 text-xs uppercase tracking-wider text-forest-700 dark:text-earth-300">
                      <th className="py-2.5 px-3">
                        <button onClick={() => toggleSort('name')} className="inline-flex items-center gap-1 hover:text-forest-950 dark:hover:text-white">
                          Campaign <ArrowUpDown className="w-3 h-3" />
                        </button>
                      </th>
                      <th className="py-2.5 px-3">Status</th>
                      <th className="py-2.5 px-3 text-right">
                        <button onClick={() => toggleSort('reach')} className="inline-flex items-center gap-1">
                          Reach <ArrowUpDown className="w-3 h-3" />
                        </button>
                      </th>
                      <th className="py-2.5 px-3 text-right">
                        <button onClick={() => toggleSort('donations')} className="inline-flex items-center gap-1">
                          Donations <ArrowUpDown className="w-3 h-3" />
                        </button>
                      </th>
                      <th className="py-2.5 px-3 text-right">
                        <button onClick={() => toggleSort('raisedInr')} className="inline-flex items-center gap-1">
                          Raised <ArrowUpDown className="w-3 h-3" />
                        </button>
                      </th>
                      <th className="py-2.5 px-3 text-right">
                        <button onClick={() => toggleSort('spendInr')} className="inline-flex items-center gap-1">
                          Spend <ArrowUpDown className="w-3 h-3" />
                        </button>
                      </th>
                      <th className="py-2.5 px-3">Top Channel</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-earth-100 dark:divide-forest-800/60">
                    {sortedCampaigns.map((c) => {
                      const pct = c.targetInr > 0 ? Math.min(100, Math.round((c.raisedInr / c.targetInr) * 100)) : 0;
                      return (
                        <tr key={c.id} className="hover:bg-earth-50 dark:hover:bg-forest-800/40 transition-colors">
                          <td className="py-3 px-3">
                            <p className="font-semibold text-forest-950 dark:text-earth-50">{c.name}</p>
                            <p className="text-[11px] text-forest-600 dark:text-earth-400">{c.program} · {pct}% of target</p>
                          </td>
                          <td className="py-3 px-3">
                            <span
                              className={`badge capitalize ${
                                c.status === 'active'
                                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300'
                                  : 'bg-earth-200 text-forest-800 dark:bg-forest-800 dark:text-earth-200'
                              }`}
                            >
                              {c.status}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-right font-mono text-xs">{formatNumber(c.reach)}</td>
                          <td className="py-3 px-3 text-right font-mono text-xs">{formatNumber(c.donations)}</td>
                          <td className="py-3 px-3 text-right font-semibold text-forest-800 dark:text-amberwarm-300">
                            {formatCurrencyInr(c.raisedInr)}
                          </td>
                          <td className="py-3 px-3 text-right font-mono text-xs">{formatCurrencyInr(c.spendInr)}</td>
                          <td className="py-3 px-3 text-xs">{getPlatformName(c.topChannel)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Data Freshness & Alerts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card p-5">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-base font-bold font-display text-forest-950 dark:text-earth-50">
                  Data Freshness (All 8 Silos)
                </h2>
                <Link to="/sources" className="text-xs font-semibold text-forest-800 dark:text-amberwarm-400 hover:underline">
                  Manage sources
                </Link>
              </div>
              <div className="space-y-2">
                {PLATFORMS.map((p) => {
                  const updated = lastUpdatedByPlatform[p.id];
                  const days = getDaysSince(updated);
                  const stale = p.connectionType === 'manual_csv' && days !== null && days > settings.thresholds.staleManualDays;
                  return (
                    <div
                      key={p.id}
                      className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-earth-50 dark:bg-forest-950/60"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: p.color }} />
                        <span className="text-xs font-semibold truncate">{p.shortName}</span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-[11px] text-earth-600 dark:text-earth-400 hidden sm:inline">
                          {updated ? formatDate(updated, settings.dateFormat) : 'Never'}
                        </span>
                        <span
                          className={`badge text-[10px] ${
                            p.connectionType === 'live_api'
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200'
                              : stale
                                ? 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-200'
                                : 'bg-amberwarm-100 text-amberwarm-800 dark:bg-amberwarm-900/40 dark:text-amberwarm-200'
                          }`}
                        >
                          {p.connectionType === 'live_api' ? 'Live' : stale ? `Stale ${days}d` : 'OK'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="card p-5">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-base font-bold font-display text-forest-950 dark:text-earth-50">
                  Active Alerts & Insights
                </h2>
                <Link to="/alerts" className="text-xs font-semibold text-forest-800 dark:text-amberwarm-400 hover:underline">
                  View all ({activeAlerts.length})
                </Link>
              </div>
              {activeAlerts.length === 0 ? (
                <div className="py-8 text-center text-sm text-forest-700 dark:text-earth-300">
                  All channels are healthy and within configured thresholds.
                </div>
              ) : (
                <div className="space-y-3">
                  {activeAlerts.map((a) => (
                    <div
                      key={a.id}
                      className={`p-3.5 rounded-xl border-l-4 bg-earth-50 dark:bg-forest-950/60 ${
                        a.severity === 'critical'
                          ? 'border-l-red-500'
                          : a.severity === 'warning'
                            ? 'border-l-amberwarm-500'
                            : 'border-l-sky-500'
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        <AlertTriangle
                          className={`w-4 h-4 shrink-0 mt-0.5 ${
                            a.severity === 'critical'
                              ? 'text-red-600'
                              : a.severity === 'warning'
                                ? 'text-amberwarm-600'
                                : 'text-sky-600'
                          }`}
                        />
                        <div>
                          <p className="text-xs font-bold text-forest-950 dark:text-earth-50">{a.title}</p>
                          <p className="text-[11px] text-forest-700 dark:text-earth-300 mt-0.5">{a.description}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
