import React, { useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { ShieldCheck, UploadCloud } from 'lucide-react';
import { ChannelSlug, PlatformId } from '../types';
import { useData } from '../contexts/DataContext';
import { PageHeader } from '../components/common/PageHeader';
import { GlobalFilterBar } from '../components/common/GlobalFilterBar';
import { KpiCard } from '../components/common/KpiCard';
import { SourceBadge } from '../components/common/SourceBadge';
import { EmptyState } from '../components/common/EmptyState';
import { ChartCard } from '../components/charts/ChartCard';
import { EngagementHeatmap } from '../components/charts/EngagementHeatmap';
import { CHART_COLORS, PLATFORM_MAP, getPlatformName } from '../data/platforms';
import { avgMetric, calcDeltaPercent, latestMetric, sumMetric } from '../utils/derivedMetrics';
import { formatCurrencyInr, formatNumber } from '../utils/format';

interface ChannelMeta {
  title: string;
  subtitle: string;
  platforms: PlatformId[];
  piiNote?: string;
}

const CHANNEL_META: Record<ChannelSlug, ChannelMeta> = {
  web: {
    title: 'Web Analytics (GA4)',
    subtitle: 'Sessions, users, pageviews, bounce rate, and engaged reading duration on the CWS website.',
    platforms: ['ga4'],
  },
  search: {
    title: 'Search Visibility (Search Console)',
    subtitle: 'Organic search impressions, clicks, click-through rate (CTR), and average ranking position.',
    platforms: ['search_console'],
  },
  social: {
    title: 'Social Outreach (Instagram & LinkedIn)',
    subtitle: 'Combined follower growth, reach/impressions, engagement rate, and posting-day heatmap. Uses monthly CSV exports to avoid 60-day API token expiry.',
    platforms: ['instagram', 'linkedin'],
  },
  video: {
    title: 'Video Outreach (YouTube)',
    subtitle: 'Documentary and field video views, watch time (hours), and net subscribers gained.',
    platforms: ['youtube'],
  },
  email: {
    title: 'Email Marketing (Flodesk)',
    subtitle: 'Newsletter subscriber growth, open rates, click rates, and unsubscribes. PII columns are stripped upstream.',
    platforms: ['flodesk'],
    piiNote: 'Flodesk exports may include subscriber emails and names. CWS Insights strips them automatically before storage.',
  },
  donations: {
    title: 'Donations & Revenue (Razorpay)',
    subtitle: 'Gross donations (INR), transaction counts, recurring supporter retention, payment success rate, and average gift size.',
    platforms: ['razorpay'],
    piiNote: 'Strict DPDP Act guardrail: raw donor names, emails, phones, PAN, UPI IDs, and addresses are NEVER stored or rendered.',
  },
  campaigns: {
    title: 'Campaign Initiatives',
    subtitle: 'Cross-platform drives across Wild Seve, Wild Shaale, Wild Surakshe, and the Doctoral Program.',
    platforms: ['campaigns'],
  },
};

export const ChannelPage: React.FC = () => {
  const { channel } = useParams<{ channel: string }>();
  const slug = (channel && channel in CHANNEL_META ? channel : 'web') as ChannelSlug;
  const meta = CHANNEL_META[slug];

  const { filteredRecords, previousRecords, campaigns, filters, settings } = useData();
  const showDelta = filters.comparePrevious && previousRecords.length > 0;

  const channelRecords = useMemo(
    () => filteredRecords.filter((r) => meta.platforms.includes(r.platform)),
    [filteredRecords, meta.platforms]
  );

  const prevChannelRecords = useMemo(
    () => previousRecords.filter((r) => meta.platforms.includes(r.platform)),
    [previousRecords, meta.platforms]
  );

  const spark = (platform: PlatformId, metric: string) => {
    const map = new Map<string, number>();
    for (const r of channelRecords) {
      if (r.platform === platform && r.metric === metric) {
        map.set(r.date, (map.get(r.date) || 0) + r.value);
      }
    }
    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([, v]) => v);
  };

  const dailySeries = useMemo(() => {
    const map = new Map<string, Record<string, string | number>>();
    for (const r of channelRecords) {
      if (!map.has(r.date)) map.set(r.date, { date: r.date.slice(5) });
      const row = map.get(r.date)!;
      const key = `${r.platform}_${r.metric}`;
      row[key] = (Number(row[key]) || 0) + r.value;
    }
    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([, row]) => row);
  }, [channelRecords]);

  // Special Campaigns view
  if (slug === 'campaigns') {
    const totalRaised = campaigns.reduce((a, c) => a + c.raisedInr, 0);
    const totalTarget = campaigns.reduce((a, c) => a + c.targetInr, 0);
    const totalReach = campaigns.reduce((a, c) => a + c.reach, 0);
    const totalDonations = campaigns.reduce((a, c) => a + c.donations, 0);

    return (
      <div>
        <PageHeader
          title={meta.title}
          subtitle={meta.subtitle}
          badge={<SourceBadge platformId="campaigns" compact />}
          actions={
            <Link to="/upload" className="btn-primary text-xs py-2">
              <UploadCloud className="w-3.5 h-3.5" /> Upload Campaigns CSV
            </Link>
          }
        />
        <GlobalFilterBar showPlatform={false} />
        {campaigns.length === 0 ? (
          <EmptyState title="No campaigns imported yet" description="Upload a Campaigns CSV in the Data Upload Center or switch to Demo data." />
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <KpiCard metricId="gross_amount" label="Total Raised" value={totalRaised} subtitle={`Target: ${formatCurrencyInr(totalTarget, true)}`} />
              <KpiCard metricId="reach" label="Campaign Reach" value={totalReach} />
              <KpiCard metricId="donation_count" label="Campaign Donations" value={totalDonations} />
              <KpiCard metricId="average_donation" label="Goal Attainment" value={totalTarget > 0 ? (totalRaised / totalTarget) * 100 : 0} unit="percent" />
            </div>

            <ChartCard title="Raised vs. Target (INR)" subtitle="Fundraising progress per campaign drive" filename="cws-campaigns-bar.png">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={campaigns} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e6dcc8" opacity={0.6} />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(val: number) => formatCurrencyInr(val)} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Bar dataKey="raisedInr" name="Raised (INR)" fill={CHART_COLORS.forest} radius={[6, 6, 0, 0]} />
                  <Bar dataKey="targetInr" name="Target (INR)" fill="#d4c3a3" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {campaigns.map((c) => {
                const pct = c.targetInr > 0 ? Math.min(100, Math.round((c.raisedInr / c.targetInr) * 100)) : 0;
                return (
                  <div key={c.id} className="card p-5 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-amberwarm-600 dark:text-amberwarm-400">
                          {c.program}
                        </span>
                        <h3 className="text-base font-bold font-display text-forest-950 dark:text-earth-50">
                          {c.name}
                        </h3>
                      </div>
                      <span className="badge capitalize bg-forest-100 text-forest-800 dark:bg-forest-800 dark:text-forest-200">
                        {c.status}
                      </span>
                    </div>
                    <div>
                      <div className="flex justify-between text-xs font-medium mb-1">
                        <span>{formatCurrencyInr(c.raisedInr)} raised</span>
                        <span>{pct}% of {formatCurrencyInr(c.targetInr)}</span>
                      </div>
                      <div className="h-2.5 rounded-full bg-earth-100 dark:bg-forest-800 overflow-hidden">
                        <div className="h-full rounded-full bg-forest-700 dark:bg-amberwarm-500" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-2 pt-2 border-t border-earth-100 dark:border-forest-800 text-xs">
                      <div>
                        <p className="text-earth-500">Reach</p>
                        <p className="font-semibold">{formatNumber(c.reach, true)}</p>
                      </div>
                      <div>
                        <p className="text-earth-500">Donations</p>
                        <p className="font-semibold">{formatNumber(c.donations)}</p>
                      </div>
                      <div>
                        <p className="text-earth-500">Top Channel</p>
                        <p className="font-semibold">{getPlatformName(c.topChannel)}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title={meta.title}
        subtitle={meta.subtitle}
        badge={
          <div className="flex flex-wrap gap-1.5">
            {meta.platforms.map((pid) => (
              <SourceBadge key={pid} platformId={pid} compact />
            ))}
          </div>
        }
        actions={
          <Link to="/upload" className="btn-primary text-xs py-2">
            <UploadCloud className="w-3.5 h-3.5" /> Upload CSV
          </Link>
        }
      />

      {meta.piiNote && (
        <div className="mb-5 p-3.5 rounded-2xl bg-forest-50 dark:bg-forest-900 border border-forest-200 dark:border-forest-700 flex items-start gap-2.5 text-xs text-forest-800 dark:text-earth-200">
          <ShieldCheck className="w-4 h-4 text-forest-700 dark:text-amberwarm-400 shrink-0 mt-0.5" />
          <span>{meta.piiNote}</span>
        </div>
      )}

      <GlobalFilterBar showPlatform={false} />

      {channelRecords.length === 0 ? (
        <EmptyState
          title={`No ${meta.title} records yet`}
          description={`Upload a validated CSV for ${meta.platforms.map((p) => PLATFORM_MAP[p].shortName).join(' / ')} or switch back to Demo data.`}
        />
      ) : (
        <div className="space-y-6">
          {/* Web (GA4) */}
          {slug === 'web' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                <KpiCard metricId="sessions" value={sumMetric(channelRecords, 'ga4', 'sessions')} deltaPercent={showDelta ? calcDeltaPercent(sumMetric(channelRecords, 'ga4', 'sessions'), sumMetric(prevChannelRecords, 'ga4', 'sessions')) : null} sparkline={spark('ga4', 'sessions')} platformId="ga4" />
                <KpiCard metricId="users" value={sumMetric(channelRecords, 'ga4', 'users')} deltaPercent={showDelta ? calcDeltaPercent(sumMetric(channelRecords, 'ga4', 'users'), sumMetric(prevChannelRecords, 'ga4', 'users')) : null} sparkline={spark('ga4', 'users')} platformId="ga4" />
                <KpiCard metricId="pageviews" value={sumMetric(channelRecords, 'ga4', 'pageviews')} deltaPercent={showDelta ? calcDeltaPercent(sumMetric(channelRecords, 'ga4', 'pageviews'), sumMetric(prevChannelRecords, 'ga4', 'pageviews')) : null} sparkline={spark('ga4', 'pageviews')} platformId="ga4" />
                <KpiCard metricId="bounce_rate" value={avgMetric(channelRecords, 'ga4', 'bounce_rate')} deltaPercent={showDelta ? calcDeltaPercent(avgMetric(channelRecords, 'ga4', 'bounce_rate'), avgMetric(prevChannelRecords, 'ga4', 'bounce_rate')) : null} sparkline={spark('ga4', 'bounce_rate')} platformId="ga4" />
                <KpiCard metricId="avg_session_duration" value={avgMetric(channelRecords, 'ga4', 'avg_session_duration')} deltaPercent={showDelta ? calcDeltaPercent(avgMetric(channelRecords, 'ga4', 'avg_session_duration'), avgMetric(prevChannelRecords, 'ga4', 'avg_session_duration')) : null} sparkline={spark('ga4', 'avg_session_duration')} platformId="ga4" />
              </div>
              <ChartCard title="Sessions, Users & Pageviews" subtitle="Daily GA4 traffic trend" filename="cws-ga4-trend.png">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={dailySeries}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e6dcc8" opacity={0.6} />
                    <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Line type="monotone" dataKey="ga4_sessions" name="Sessions" stroke={CHART_COLORS.forest} strokeWidth={2.5} dot={false} />
                    <Line type="monotone" dataKey="ga4_users" name="Users" stroke={CHART_COLORS.emerald} strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="ga4_pageviews" name="Pageviews" stroke={CHART_COLORS.amber} strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </ChartCard>
            </>
          )}

          {/* Search Console */}
          {slug === 'search' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <KpiCard metricId="impressions" value={sumMetric(channelRecords, 'search_console', 'impressions')} deltaPercent={showDelta ? calcDeltaPercent(sumMetric(channelRecords, 'search_console', 'impressions'), sumMetric(prevChannelRecords, 'search_console', 'impressions')) : null} sparkline={spark('search_console', 'impressions')} platformId="search_console" />
                <KpiCard metricId="clicks" value={sumMetric(channelRecords, 'search_console', 'clicks')} deltaPercent={showDelta ? calcDeltaPercent(sumMetric(channelRecords, 'search_console', 'clicks'), sumMetric(prevChannelRecords, 'search_console', 'clicks')) : null} sparkline={spark('search_console', 'clicks')} platformId="search_console" />
                <KpiCard metricId="ctr" value={avgMetric(channelRecords, 'search_console', 'ctr')} deltaPercent={showDelta ? calcDeltaPercent(avgMetric(channelRecords, 'search_console', 'ctr'), avgMetric(prevChannelRecords, 'search_console', 'ctr')) : null} sparkline={spark('search_console', 'ctr')} platformId="search_console" />
                <KpiCard metricId="avg_position" value={avgMetric(channelRecords, 'search_console', 'avg_position')} deltaPercent={showDelta ? calcDeltaPercent(avgMetric(channelRecords, 'search_console', 'avg_position'), avgMetric(prevChannelRecords, 'search_console', 'avg_position')) : null} sparkline={spark('search_console', 'avg_position')} platformId="search_console" />
              </div>
              <ChartCard title="Organic Impressions & Clicks" subtitle="Google Search Console daily trend" filename="cws-gsc-trend.png">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={dailySeries}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e6dcc8" opacity={0.6} />
                    <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                    <YAxis yAxisId="left" tick={{ fontSize: 11 }} />
                    <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Line yAxisId="left" type="monotone" dataKey="search_console_impressions" name="Impressions" stroke={CHART_COLORS.sky} strokeWidth={2.5} dot={false} />
                    <Line yAxisId="right" type="monotone" dataKey="search_console_clicks" name="Clicks" stroke={CHART_COLORS.amber} strokeWidth={2.5} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </ChartCard>
            </>
          )}

          {/* Social */}
          {slug === 'social' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <KpiCard metricId="followers" label="Instagram Followers" value={latestMetric(channelRecords, 'instagram', 'followers')} sparkline={spark('instagram', 'followers')} platformId="instagram" />
                <KpiCard metricId="reach" label="Instagram Reach" value={sumMetric(channelRecords, 'instagram', 'reach')} deltaPercent={showDelta ? calcDeltaPercent(sumMetric(channelRecords, 'instagram', 'reach'), sumMetric(prevChannelRecords, 'instagram', 'reach')) : null} sparkline={spark('instagram', 'reach')} platformId="instagram" />
                <KpiCard metricId="engagement_rate" label="Instagram Engagement Rate" value={avgMetric(channelRecords, 'instagram', 'engagement_rate')} sparkline={spark('instagram', 'engagement_rate')} platformId="instagram" />
                <KpiCard metricId="followers" label="LinkedIn Followers" value={latestMetric(channelRecords, 'linkedin', 'followers')} sparkline={spark('linkedin', 'followers')} platformId="linkedin" />
                <KpiCard metricId="reach" label="LinkedIn Impressions" value={sumMetric(channelRecords, 'linkedin', 'impressions')} deltaPercent={showDelta ? calcDeltaPercent(sumMetric(channelRecords, 'linkedin', 'impressions'), sumMetric(prevChannelRecords, 'linkedin', 'impressions')) : null} sparkline={spark('linkedin', 'impressions')} platformId="linkedin" />
                <KpiCard metricId="engagement_rate" label="LinkedIn Engagement Rate" value={avgMetric(channelRecords, 'linkedin', 'engagement_rate')} sparkline={spark('linkedin', 'engagement_rate')} platformId="linkedin" />
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <ChartCard title="Instagram Reach vs. LinkedIn Impressions" filename="cws-social-trend.png">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={dailySeries}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e6dcc8" opacity={0.6} />
                      <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Legend wrapperStyle={{ fontSize: 12 }} />
                      <Line type="monotone" dataKey="instagram_reach" name="Instagram Reach" stroke={CHART_COLORS.amber} strokeWidth={2.5} dot={false} />
                      <Line type="monotone" dataKey="linkedin_impressions" name="LinkedIn Impressions" stroke={CHART_COLORS.emerald} strokeWidth={2.5} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </ChartCard>
                <ChartCard title="Posting Day vs. Engagement Rate" heightClass="min-h-[18rem]" hideExport>
                  <EngagementHeatmap records={channelRecords} />
                </ChartCard>
              </div>
            </>
          )}

          {/* Video */}
          {slug === 'video' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <KpiCard metricId="views" value={sumMetric(channelRecords, 'youtube', 'views')} deltaPercent={showDelta ? calcDeltaPercent(sumMetric(channelRecords, 'youtube', 'views'), sumMetric(prevChannelRecords, 'youtube', 'views')) : null} sparkline={spark('youtube', 'views')} platformId="youtube" />
                <KpiCard metricId="watch_time_hours" value={sumMetric(channelRecords, 'youtube', 'watch_time_hours')} deltaPercent={showDelta ? calcDeltaPercent(sumMetric(channelRecords, 'youtube', 'watch_time_hours'), sumMetric(prevChannelRecords, 'youtube', 'watch_time_hours')) : null} sparkline={spark('youtube', 'watch_time_hours')} platformId="youtube" />
                <KpiCard metricId="subscribers_gained" value={sumMetric(channelRecords, 'youtube', 'subscribers_gained')} deltaPercent={showDelta ? calcDeltaPercent(sumMetric(channelRecords, 'youtube', 'subscribers_gained'), sumMetric(prevChannelRecords, 'youtube', 'subscribers_gained')) : null} sparkline={spark('youtube', 'subscribers_gained')} platformId="youtube" />
              </div>
              <ChartCard title="YouTube Views & Watch Time" filename="cws-youtube-trend.png">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dailySeries}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e6dcc8" opacity={0.6} />
                    <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Bar dataKey="youtube_views" name="Views" fill={CHART_COLORS.terracotta} radius={[4, 4, 0, 0]} />
                    <Bar dataKey="youtube_watch_time_hours" name="Watch Time (hrs)" fill={CHART_COLORS.forest} radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </ChartCard>
            </>
          )}

          {/* Email */}
          {slug === 'email' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <KpiCard metricId="subscribers" value={latestMetric(channelRecords, 'flodesk', 'subscribers')} sparkline={spark('flodesk', 'subscribers')} platformId="flodesk" />
                <KpiCard metricId="open_rate" value={avgMetric(channelRecords, 'flodesk', 'open_rate')} deltaPercent={showDelta ? calcDeltaPercent(avgMetric(channelRecords, 'flodesk', 'open_rate'), avgMetric(prevChannelRecords, 'flodesk', 'open_rate')) : null} sparkline={spark('flodesk', 'open_rate')} platformId="flodesk" />
                <KpiCard metricId="click_rate" value={avgMetric(channelRecords, 'flodesk', 'click_rate')} deltaPercent={showDelta ? calcDeltaPercent(avgMetric(channelRecords, 'flodesk', 'click_rate'), avgMetric(prevChannelRecords, 'flodesk', 'click_rate')) : null} sparkline={spark('flodesk', 'click_rate')} platformId="flodesk" />
                <KpiCard metricId="unsubscribes" value={sumMetric(channelRecords, 'flodesk', 'unsubscribes')} sparkline={spark('flodesk', 'unsubscribes')} platformId="flodesk" />
              </div>
              <ChartCard title="Newsletter Open Rate vs. Click Rate (%)" subtitle="Notice recent open rate dip flagged in Alerts" filename="cws-flodesk-trend.png">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={dailySeries}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e6dcc8" opacity={0.6} />
                    <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Line type="monotone" dataKey="flodesk_open_rate" name="Open Rate (%)" stroke={CHART_COLORS.ochre} strokeWidth={2.5} />
                    <Line type="monotone" dataKey="flodesk_click_rate" name="Click Rate (%)" stroke={CHART_COLORS.forest} strokeWidth={2.5} />
                  </LineChart>
                </ResponsiveContainer>
              </ChartCard>
            </>
          )}

          {/* Donations */}
          {slug === 'donations' && (() => {
            const gross = sumMetric(channelRecords, 'razorpay', 'gross_amount');
            const prevGross = sumMetric(prevChannelRecords, 'razorpay', 'gross_amount');
            const count = sumMetric(channelRecords, 'razorpay', 'donation_count');
            const prevCount = sumMetric(prevChannelRecords, 'razorpay', 'donation_count');
            const donors = sumMetric(channelRecords, 'razorpay', 'donor_count');
            const retention = avgMetric(channelRecords, 'razorpay', 'recurring_retention');
            const successRate = avgMetric(channelRecords, 'razorpay', 'payment_success_rate');
            const avgGift = count > 0 ? gross / count : 0;

            return (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <KpiCard metricId="gross_amount" value={gross} deltaPercent={showDelta ? calcDeltaPercent(gross, prevGross) : null} sparkline={spark('razorpay', 'gross_amount')} platformId="razorpay" />
                  <KpiCard metricId="donation_count" value={count} deltaPercent={showDelta ? calcDeltaPercent(count, prevCount) : null} sparkline={spark('razorpay', 'donation_count')} platformId="razorpay" />
                  <KpiCard metricId="donor_count" value={donors} sparkline={spark('razorpay', 'donor_count')} platformId="razorpay" />
                  <KpiCard metricId="recurring_retention" value={retention} sparkline={spark('razorpay', 'recurring_retention')} platformId="razorpay" />
                  <KpiCard metricId="payment_success_rate" value={successRate} sparkline={spark('razorpay', 'payment_success_rate')} platformId="razorpay" />
                  <KpiCard metricId="average_donation" value={avgGift} platformId="razorpay" />
                </div>
                <ChartCard title="Daily Gross Donations (INR)" subtitle={`Aggregate-only view (${settings.dataMode === 'demo' ? 'Demo seed' : 'Sanitized CSV'})`} filename="cws-razorpay-donations.png">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={dailySeries}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e6dcc8" opacity={0.6} />
                      <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip formatter={(val: number) => formatCurrencyInr(val)} />
                      <Bar dataKey="razorpay_gross_amount" name="Gross Donations (INR)" fill={CHART_COLORS.sage} radius={[5, 5, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </ChartCard>
              </>
            );
          })()}
        </div>
      )}
    </div>
  );
};
