import React from 'react';
import { Link } from 'react-router-dom';
import { UploadCloud, Radio, FileSpreadsheet, AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';
import { PLATFORMS } from '../data/platforms';
import { useData } from '../contexts/DataContext';
import { PageHeader } from '../components/common/PageHeader';
import { formatDate } from '../utils/format';
import { getDaysSince } from '../utils/derivedMetrics';

export const SourcesStatusPage: React.FC = () => {
  const { lastUpdatedByPlatform, settings } = useData();

  const nextDueFor = (lastUpdated: string | undefined, isManual: boolean) => {
    if (!isManual) return 'Auto (daily)';
    if (!lastUpdated) return 'Immediate';
    const dt = new Date(lastUpdated);
    dt.setDate(dt.getDate() + 30);
    return formatDate(dt.toISOString(), settings.dateFormat);
  };

  return (
    <div>
      <PageHeader
        title="Data Sources & Refresh Status"
        subtitle={`Live transparency across all 8 CWS silos. Manual CSV sources older than ${settings.thresholds.staleManualDays} days trigger an automatic stale warning.`}
        actions={
          <Link to="/upload" className="btn-primary text-xs py-2">
            <UploadCloud className="w-3.5 h-3.5" /> Update Manual CSV
          </Link>
        }
      />

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="bg-earth-50 dark:bg-forest-950 border-b border-earth-200 dark:border-forest-800 uppercase tracking-wider text-forest-700 dark:text-earth-300">
                <th className="py-3 px-4">Platform / Silo</th>
                <th className="py-3 px-4">Connection Type</th>
                <th className="py-3 px-4">Last Updated</th>
                <th className="py-3 px-4">Next Due</th>
                <th className="py-3 px-4">PII Risk</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Owner</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-earth-100 dark:divide-forest-800/60">
              {PLATFORMS.map((p) => {
                const updated = lastUpdatedByPlatform[p.id];
                const days = getDaysSince(updated);
                const isManual = p.connectionType === 'manual_csv';
                const isStale = isManual && days !== null && days > settings.thresholds.staleManualDays;
                const isMissing = !updated;

                return (
                  <tr key={p.id} className="hover:bg-earth-50 dark:hover:bg-forest-800/40">
                    <td className="py-3.5 px-4 min-w-[200px]">
                      <div className="flex items-center gap-2.5">
                        <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: p.color }} />
                        <div>
                          <Link
                            to={`/channels/${p.channelSlug}`}
                            className="font-bold text-forest-950 dark:text-earth-50 hover:underline"
                          >
                            {p.name}
                          </Link>
                          <p className="text-[11px] text-earth-600 dark:text-earth-400">{p.defaultRefreshCadence}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {isManual ? (
                        <span className="badge bg-amberwarm-100 text-amberwarm-800 dark:bg-amberwarm-900/40 dark:text-amberwarm-200">
                          <FileSpreadsheet className="w-3 h-3" /> Manual CSV
                        </span>
                      ) : (
                        <span className="badge bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200">
                          <Radio className="w-3 h-3" /> Live API Feed
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap font-mono">
                      {updated ? formatDate(updated, settings.dateFormat) : 'Never'}
                      {days !== null && (
                        <span className="block text-[10px] text-earth-500">
                          {days === 0 ? 'Today' : `${days} days ago`}
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap font-mono">
                      {nextDueFor(updated, isManual)}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {p.piiRisk === 'high' ? (
                        <span className="badge bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-200">
                          <ShieldAlert className="w-3 h-3" /> High (Auto-scrub)
                        </span>
                      ) : p.piiRisk === 'medium' ? (
                        <span className="badge bg-amberwarm-100 text-amberwarm-800 dark:bg-amberwarm-900/40 dark:text-amberwarm-200">
                          Medium
                        </span>
                      ) : (
                        <span className="badge bg-forest-100 text-forest-800 dark:bg-forest-800 dark:text-forest-200">
                          None
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {isMissing ? (
                        <span className="badge bg-earth-200 text-forest-800 dark:bg-forest-800 dark:text-earth-200">
                          Awaiting CSV
                        </span>
                      ) : isStale ? (
                        <span className="badge bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-200">
                          <AlertTriangle className="w-3 h-3" /> Stale ({days}d)
                        </span>
                      ) : (
                        <span className="badge bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200">
                          <CheckCircle2 className="w-3 h-3" /> Healthy
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">{p.owner}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* API Limitations Explanation Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
        {PLATFORMS.map((p) => (
          <div key={p.id} className="card p-4">
            <p className="text-xs font-bold text-forest-950 dark:text-earth-50">{p.shortName} Constraint Note</p>
            <p className="text-[11px] text-forest-700 dark:text-earth-300 mt-1 leading-relaxed">
              {p.apiLimitation}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};
