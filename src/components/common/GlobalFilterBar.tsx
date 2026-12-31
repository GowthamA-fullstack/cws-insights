import React from 'react';
import { Filter, Calendar, RotateCcw } from 'lucide-react';
import { useData } from '../../contexts/DataContext';
import { PLATFORMS } from '../../data/platforms';
import { PlatformId } from '../../types';

export const GlobalFilterBar: React.FC<{ showPlatform?: boolean }> = ({ showPlatform = true }) => {
  const { filters, setFilters, availableCampaignNames, settings, updateSettings } = useData();

  const reset = () =>
    setFilters({
      dateRange: '30d',
      customStart: '',
      customEnd: '',
      platform: 'all',
      campaign: 'all',
      comparePrevious: true,
    });

  return (
    <div className="card p-3.5 mb-6 no-print">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-forest-700 dark:text-earth-300 mr-1">
          <Filter className="w-3.5 h-3.5" />
          <span>Filters</span>
        </div>

        {/* Date range */}
        <div className="flex items-center gap-1.5">
          <Calendar className="w-3.5 h-3.5 text-earth-500" />
          <select
            aria-label="Date range filter"
            value={filters.dateRange}
            onChange={(e) =>
              setFilters((f) => ({
                ...f,
                dateRange: e.target.value as typeof f.dateRange,
              }))
            }
            className="input-field py-1.5 px-2.5 text-xs w-auto"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
            <option value="all">All records</option>
            <option value="custom">Custom range</option>
          </select>
        </div>

        {filters.dateRange === 'custom' && (
          <div className="flex items-center gap-1.5">
            <input
              type="date"
              aria-label="Start date"
              value={filters.customStart}
              onChange={(e) => setFilters((f) => ({ ...f, customStart: e.target.value }))}
              className="input-field py-1 px-2 text-xs w-auto"
            />
            <span className="text-xs text-earth-500">to</span>
            <input
              type="date"
              aria-label="End date"
              value={filters.customEnd}
              onChange={(e) => setFilters((f) => ({ ...f, customEnd: e.target.value }))}
              className="input-field py-1 px-2 text-xs w-auto"
            />
          </div>
        )}

        {/* Platform */}
        {showPlatform && (
          <select
            aria-label="Platform filter"
            value={filters.platform}
            onChange={(e) =>
              setFilters((f) => ({ ...f, platform: e.target.value as PlatformId | 'all' }))
            }
            className="input-field py-1.5 px-2.5 text-xs w-auto"
          >
            <option value="all">All 8 platforms</option>
            {PLATFORMS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.shortName}
              </option>
            ))}
          </select>
        )}

        {/* Campaign */}
        <select
          aria-label="Campaign filter"
          value={filters.campaign}
          onChange={(e) => setFilters((f) => ({ ...f, campaign: e.target.value }))}
          className="input-field py-1.5 px-2.5 text-xs w-auto"
        >
          <option value="all">All campaigns</option>
          {availableCampaignNames.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>

        {/* Compare toggle */}
        <label className="inline-flex items-center gap-1.5 text-xs font-medium text-forest-800 dark:text-earth-200 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={filters.comparePrevious}
            onChange={(e) => setFilters((f) => ({ ...f, comparePrevious: e.target.checked }))}
            className="rounded border-earth-300 text-forest-700 focus:ring-forest-500"
          />
          Compare previous period
        </label>

        {/* Demo vs Uploaded data mode toggle */}
        <div className="ml-auto flex items-center gap-2">
          <div
            className="inline-flex rounded-xl border border-earth-200 dark:border-forest-700 p-0.5 bg-earth-100 dark:bg-forest-950"
            role="group"
            aria-label="Data source mode"
          >
            <button
              type="button"
              onClick={() => updateSettings({ dataMode: 'demo' })}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                settings.dataMode === 'demo'
                  ? 'bg-white dark:bg-forest-800 text-forest-900 dark:text-earth-50 shadow-sm'
                  : 'text-forest-700 dark:text-earth-400'
              }`}
            >
              Demo data
            </button>
            <button
              type="button"
              onClick={() => updateSettings({ dataMode: 'live' })}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                settings.dataMode === 'live'
                  ? 'bg-forest-800 text-white shadow-sm'
                  : 'text-forest-700 dark:text-earth-400'
              }`}
            >
              Uploaded data
            </button>
          </div>
          <button
            type="button"
            onClick={reset}
            className="p-1.5 rounded-lg text-earth-600 hover:bg-earth-100 dark:text-earth-300 dark:hover:bg-forest-800"
            title="Reset filters"
            aria-label="Reset filters"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
