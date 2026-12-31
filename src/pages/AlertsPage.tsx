import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, Info, RotateCcw, Settings, X } from 'lucide-react';
import { useData } from '../contexts/DataContext';
import { PageHeader } from '../components/common/PageHeader';
import { PLATFORM_MAP } from '../data/platforms';

export const AlertsPage: React.FC = () => {
  const { alerts, dismissAlert, resetDismissedAlerts, settings } = useData();
  const [filter, setFilter] = useState<'all' | 'critical' | 'warning' | 'info'>('all');

  const visible = alerts.filter((a) => !a.dismissed && (filter === 'all' || a.severity === filter));
  const dismissedCount = alerts.filter((a) => a.dismissed).length;

  return (
    <div>
      <PageHeader
        title="Alerts & Insights"
        subtitle="Rule-based early warnings built to stop 3–4 week reporting lag. Thresholds are customizable in Settings."
        actions={
          <>
            {dismissedCount > 0 && (
              <button onClick={resetDismissedAlerts} className="btn-secondary text-xs py-2">
                <RotateCcw className="w-3.5 h-3.5" /> Restore Dismissed ({dismissedCount})
              </button>
            )}
            <Link to="/settings" className="btn-primary text-xs py-2">
              <Settings className="w-3.5 h-3.5" /> Configure Thresholds
            </Link>
          </>
        }
      />

      {/* Active Rules Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        <div className="card p-3.5 text-xs">
          <p className="text-earth-600 dark:text-earth-400">Stale Manual Data Limit</p>
          <p className="text-lg font-bold font-display text-forest-950 dark:text-earth-50">
            &gt; {settings.thresholds.staleManualDays} days
          </p>
        </div>
        <div className="card p-3.5 text-xs">
          <p className="text-earth-600 dark:text-earth-400">WoW Donation Drop</p>
          <p className="text-lg font-bold font-display text-forest-950 dark:text-earth-50">
            ≥ {settings.thresholds.donationDropPercent}%
          </p>
        </div>
        <div className="card p-3.5 text-xs">
          <p className="text-earth-600 dark:text-earth-400">Email Open Rate Decline</p>
          <p className="text-lg font-bold font-display text-forest-950 dark:text-earth-50">
            ≥ {settings.thresholds.emailOpenDropPercent} pts
          </p>
        </div>
        <div className="card p-3.5 text-xs">
          <p className="text-earth-600 dark:text-earth-400">Min Payment Success</p>
          <p className="text-lg font-bold font-display text-forest-950 dark:text-earth-50">
            &lt; {settings.thresholds.minPaymentSuccessRate}%
          </p>
        </div>
      </div>

      {/* Severity Filter Pills */}
      <div className="flex flex-wrap gap-2 mb-5">
        {(['all', 'critical', 'warning', 'info'] as const).map((sev) => (
          <button
            key={sev}
            onClick={() => setFilter(sev)}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium capitalize transition-colors ${
              filter === sev
                ? 'bg-forest-800 text-white'
                : 'bg-earth-100 dark:bg-forest-900 text-forest-800 dark:text-earth-200 hover:bg-earth-200'
            }`}
          >
            {sev}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="card p-10 text-center">
          <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto mb-3" />
          <h2 className="text-base font-bold">No active alerts in this view</h2>
          <p className="text-xs text-forest-700 dark:text-earth-300 mt-1">
            All monitored sources and KPIs are within healthy thresholds.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {visible.map((a) => (
            <div
              key={a.id}
              className={`card p-5 border-l-4 ${
                a.severity === 'critical'
                  ? 'border-l-red-500'
                  : a.severity === 'warning'
                    ? 'border-l-amberwarm-500'
                    : 'border-l-sky-500'
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  {a.severity === 'info' ? (
                    <Info className="w-5 h-5 text-sky-600 shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle
                      className={`w-5 h-5 shrink-0 mt-0.5 ${
                        a.severity === 'critical' ? 'text-red-600' : 'text-amberwarm-600'
                      }`}
                    />
                  )}
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`badge uppercase text-[10px] ${
                          a.severity === 'critical'
                            ? 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-200'
                            : a.severity === 'warning'
                              ? 'bg-amberwarm-100 text-amberwarm-800 dark:bg-amberwarm-900/40 dark:text-amberwarm-200'
                              : 'bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-200'
                        }`}
                      >
                        {a.severity}
                      </span>
                      {a.platform && (
                        <span className="text-[11px] font-medium text-earth-600 dark:text-earth-400">
                          {PLATFORM_MAP[a.platform]?.shortName}
                        </span>
                      )}
                      {a.metricValue && (
                        <span className="font-mono text-[11px] bg-earth-100 dark:bg-forest-950 px-2 py-0.5 rounded">
                          Observed: {a.metricValue} (Rule: {a.threshold})
                        </span>
                      )}
                    </div>
                    <h2 className="text-sm font-bold text-forest-950 dark:text-earth-50 mt-1.5">
                      {a.title}
                    </h2>
                    <p className="text-xs text-forest-700 dark:text-earth-300 mt-1">
                      {a.description}
                    </p>
                    <p className="text-xs text-forest-900 dark:text-amberwarm-200 mt-2 bg-earth-50 dark:bg-forest-950/70 px-3 py-2 rounded-lg">
                      <strong>Recommended action:</strong> {a.recommendation}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => dismissAlert(a.id)}
                  className="p-1.5 rounded-lg text-earth-500 hover:bg-earth-100 dark:hover:bg-forest-800 shrink-0"
                  aria-label="Dismiss alert"
                  title="Dismiss"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
