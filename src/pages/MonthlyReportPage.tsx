import React, { useMemo } from 'react';
import { Printer, Download, Leaf, ShieldCheck } from 'lucide-react';
import { useData } from '../contexts/DataContext';
import { PageHeader } from '../components/common/PageHeader';
import { PROJECT_META } from '../data/masterBrief';
import { PLATFORMS } from '../data/platforms';
import { avgMetric, computeDerivedMetrics, latestMetric, sumMetric } from '../utils/derivedMetrics';
import { formatCurrencyInr, formatDate, formatNumber, formatPercent } from '../utils/format';
import { exportRecordsToCsv } from '../utils/exportUtils';

export const MonthlyReportPage: React.FC = () => {
  const { filteredRecords, previousRecords, campaigns, sourceRegister, lastUpdatedByPlatform, alerts, settings } = useData();

  const derived = useMemo(
    () => computeDerivedMetrics(filteredRecords, previousRecords, campaigns),
    [filteredRecords, previousRecords, campaigns]
  );

  const summaryRows = [
    { label: 'GA4 Sessions', value: formatNumber(sumMetric(filteredRecords, 'ga4', 'sessions')), source: 'GA4 (Live)' },
    { label: 'GA4 Users', value: formatNumber(sumMetric(filteredRecords, 'ga4', 'users')), source: 'GA4 (Live)' },
    { label: 'Search Impressions', value: formatNumber(sumMetric(filteredRecords, 'search_console', 'impressions')), source: 'Search Console (Live)' },
    { label: 'Search Clicks', value: formatNumber(sumMetric(filteredRecords, 'search_console', 'clicks')), source: 'Search Console (Live)' },
    { label: 'YouTube Views', value: formatNumber(sumMetric(filteredRecords, 'youtube', 'views')), source: 'YouTube (Live)' },
    { label: 'YouTube Watch Time (hrs)', value: formatNumber(sumMetric(filteredRecords, 'youtube', 'watch_time_hours')), source: 'YouTube (Live)' },
    { label: 'Instagram Reach', value: formatNumber(sumMetric(filteredRecords, 'instagram', 'reach')), source: `Instagram (CSV · ${formatDate(lastUpdatedByPlatform.instagram, settings.dateFormat)})` },
    { label: 'LinkedIn Impressions', value: formatNumber(sumMetric(filteredRecords, 'linkedin', 'impressions')), source: `LinkedIn (CSV · ${formatDate(lastUpdatedByPlatform.linkedin, settings.dateFormat)})` },
    { label: 'Flodesk Subscribers', value: formatNumber(latestMetric(filteredRecords, 'flodesk', 'subscribers')), source: `Flodesk (CSV · ${formatDate(lastUpdatedByPlatform.flodesk, settings.dateFormat)})` },
    { label: 'Flodesk Avg Open Rate', value: formatPercent(avgMetric(filteredRecords, 'flodesk', 'open_rate')), source: 'Flodesk (CSV)' },
    { label: 'Razorpay Gross Donations', value: formatCurrencyInr(derived.grossDonationsInr), source: `Razorpay (CSV · ${formatDate(lastUpdatedByPlatform.razorpay, settings.dateFormat)})` },
    { label: 'Razorpay Donation Count', value: formatNumber(derived.totalDonations), source: 'Razorpay (CSV)' },
    { label: 'Average Donation', value: formatCurrencyInr(derived.averageDonationInr), source: 'Derived' },
    { label: 'Click-to-Donation Conversion', value: formatPercent(derived.clickToDonationConversion, 2), source: 'Derived' },
  ];

  return (
    <div>
      <PageHeader
        title="Monthly Communications Report"
        subtitle="Print-friendly executive summary formatted for PDF export and trustee briefings."
        actions={
          <>
            <button
              onClick={() => exportRecordsToCsv(filteredRecords, 'cws-monthly-report-data.csv')}
              className="btn-secondary text-xs py-2"
            >
              <Download className="w-3.5 h-3.5" /> Export CSV
            </button>
            <button onClick={() => window.print()} className="btn-primary text-xs py-2">
              <Printer className="w-3.5 h-3.5" /> Print / Save PDF
            </button>
          </>
        }
      />

      <div className="card p-6 sm:p-8 space-y-6 bg-white dark:bg-forest-900">
        {/* Report Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-earth-200 dark:border-forest-800 pb-5">
          <div>
            <div className="flex items-center gap-2 text-forest-800 dark:text-amberwarm-400">
              <Leaf className="w-5 h-5" />
              <span className="font-display font-bold text-lg">{PROJECT_META.partner}</span>
            </div>
            <h2 className="text-xl font-bold font-display text-forest-950 dark:text-earth-50 mt-1">
              CWS Insights — Monthly Communications Summary
            </h2>
            <p className="text-xs text-forest-700 dark:text-earth-300 mt-1">
              Generated on {formatDate(new Date().toISOString(), settings.dateFormat)} · Data mode:{' '}
              <strong>{settings.dataMode === 'demo' ? 'Demo data (seeded)' : 'Uploaded live data'}</strong>
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs bg-forest-50 dark:bg-forest-950 px-3 py-2 rounded-xl border border-forest-200 dark:border-forest-800">
            <ShieldCheck className="w-4 h-4 text-forest-700 dark:text-amberwarm-400" />
            <span>Aggregate-only · Zero donor PII</span>
          </div>
        </div>

        {/* Summary KPI Table */}
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-forest-800 dark:text-amberwarm-400 mb-3">
            1. Cross-Channel Performance Summary
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-earth-200 dark:border-forest-800 text-xs text-left uppercase text-forest-700 dark:text-earth-300">
                  <th className="py-2 pr-4">Metric</th>
                  <th className="py-2 pr-4 text-right">Value</th>
                  <th className="py-2">Source & Freshness</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-earth-100 dark:divide-forest-800/60">
                {summaryRows.map((row) => (
                  <tr key={row.label}>
                    <td className="py-2 pr-4 font-medium">{row.label}</td>
                    <td className="py-2 pr-4 text-right font-bold font-mono">{row.value}</td>
                    <td className="py-2 text-xs text-forest-700 dark:text-earth-400">{row.source}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Verified Annual Report TS2596 Snapshot */}
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-forest-800 dark:text-amberwarm-400 mb-3">
            2. Verified FY2024–25 Annual Report Measures (TS2596)
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {sourceRegister.slice(0, 6).map((entry) => (
              <div key={entry.id} className="p-3 rounded-xl border border-earth-200 dark:border-forest-800">
                <p className="text-2xl font-bold font-display text-forest-900 dark:text-amberwarm-300">{entry.value}</p>
                <p className="text-xs font-semibold mt-0.5">{entry.measure}</p>
                <p className="text-[10px] text-earth-600 dark:text-earth-400 mt-1">{entry.sourceReference}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Data Sources & Alerts */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-forest-800 dark:text-amberwarm-400 mb-2">
              3. Data Source Status
            </h3>
            <ul className="space-y-1 text-xs">
              {PLATFORMS.map((p) => (
                <li key={p.id} className="flex justify-between py-1 border-b border-earth-100 dark:border-forest-800">
                  <span>{p.shortName}</span>
                  <span className="text-forest-700 dark:text-earth-400">
                    {p.connectionType === 'live_api' ? 'Live API' : 'Manual CSV'} · {formatDate(lastUpdatedByPlatform[p.id], settings.dateFormat)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-forest-800 dark:text-amberwarm-400 mb-2">
              4. Active Alerts Noted
            </h3>
            {alerts.filter((a) => !a.dismissed).length === 0 ? (
              <p className="text-xs text-forest-700 dark:text-earth-300">No active alerts triggered.</p>
            ) : (
              <ul className="space-y-1.5 text-xs">
                {alerts
                  .filter((a) => !a.dismissed)
                  .map((a) => (
                    <li key={a.id} className="p-2 rounded-lg bg-earth-50 dark:bg-forest-950">
                      <span className="font-semibold">[{a.severity.toUpperCase()}]</span> {a.title}
                    </li>
                  ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
