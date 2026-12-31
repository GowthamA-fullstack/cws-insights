import React from 'react';
import { Radio, FileSpreadsheet, AlertTriangle } from 'lucide-react';
import { PlatformId } from '../../types';
import { PLATFORM_MAP } from '../../data/platforms';
import { useData } from '../../contexts/DataContext';
import { formatDate } from '../../utils/format';
import { getDaysSince } from '../../utils/derivedMetrics';

interface SourceBadgeProps {
  platformId: PlatformId;
  compact?: boolean;
}

export const SourceBadge: React.FC<SourceBadgeProps> = ({ platformId, compact = false }) => {
  const { lastUpdatedByPlatform, settings } = useData();
  const platform = PLATFORM_MAP[platformId];
  const updatedAt = lastUpdatedByPlatform[platformId];
  const days = getDaysSince(updatedAt);
  const isManual = platform?.connectionType === 'manual_csv';
  const isStale = isManual && days !== null && days > settings.thresholds.staleManualDays;

  if (!isManual && settings.dataMode === 'demo') {
    return (
      <span
        className="badge bg-forest-100 text-forest-800 dark:bg-forest-800 dark:text-forest-200 border border-forest-200 dark:border-forest-700"
        title="GA4, Search Console, and YouTube use native live connectors in production Looker Studio. Showing Demo data here."
      >
        <Radio className="w-3 h-3 shrink-0" />
        <span>{compact ? 'Live API (Demo)' : 'Live API Feed · Demo data'}</span>
      </span>
    );
  }

  if (!isManual) {
    return (
      <span className="badge bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800">
        <Radio className="w-3 h-3 shrink-0" />
        <span>{compact ? 'Live API Feed' : `Live API Feed · ${formatDate(updatedAt, settings.dateFormat)}`}</span>
      </span>
    );
  }

  if (isStale) {
    return (
      <span
        className="badge bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-200 border border-red-200 dark:border-red-800"
        title={`Stale manual data (${days} days old; limit is ${settings.thresholds.staleManualDays} days). Upload a new CSV.`}
      >
        <AlertTriangle className="w-3 h-3 shrink-0" />
        <span>
          {compact
            ? `Stale (${days}d)`
            : `Manual data updated on ${formatDate(updatedAt, settings.dateFormat)} (${days}d ago)`}
        </span>
      </span>
    );
  }

  return (
    <span
      className="badge bg-amberwarm-100 text-amberwarm-800 dark:bg-amberwarm-900/40 dark:text-amberwarm-200 border border-amberwarm-200 dark:border-amberwarm-800"
      title={`Updated manually via sanitized CSV${settings.dataMode === 'demo' ? ' (Demo seed)' : ''}`}
    >
      <FileSpreadsheet className="w-3 h-3 shrink-0" />
      <span>
        {updatedAt
          ? compact
            ? formatDate(updatedAt, settings.dateFormat)
            : `Manual data updated on ${formatDate(updatedAt, settings.dateFormat)}`
          : 'No manual CSV yet'}
      </span>
    </span>
  );
};
