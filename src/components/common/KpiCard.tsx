import React, { useEffect, useState } from 'react';
import { Info, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area } from 'recharts';
import { PlatformId } from '../../types';
import { METRIC_DEF_MAP } from '../../data/metrics';
import { SourceBadge } from './SourceBadge';
import { formatCurrencyInr, formatDuration, formatNumber, formatPercent } from '../../utils/format';

interface KpiCardProps {
  metricId: string;
  label?: string;
  value: number | string;
  unit?: 'number' | 'currency_inr' | 'percent' | 'seconds' | 'rank' | 'text';
  deltaPercent?: number | null;
  sparkline?: number[];
  platformId?: PlatformId;
  higherIsBetter?: boolean;
  subtitle?: string;
  compact?: boolean;
}

function useAnimatedValue(target: number, enabled: boolean): number {
  const [display, setDisplay] = useState(target);

  useEffect(() => {
    if (!enabled || !Number.isFinite(target)) {
      setDisplay(target);
      return;
    }
    const startVal = 0;
    const duration = 550;
    const startTime = performance.now();
    let frame = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(startVal + (target - startVal) * eased);
      if (progress < 1) frame = requestAnimationFrame(tick);
      else setDisplay(target);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, enabled]);

  return display;
}

export const KpiCard: React.FC<KpiCardProps> = ({
  metricId,
  label,
  value,
  unit,
  deltaPercent = null,
  sparkline = [],
  platformId,
  higherIsBetter,
  subtitle,
  compact = true,
}) => {
  const def = METRIC_DEF_MAP[metricId];
  const resolvedLabel = label ?? def?.name ?? metricId;
  const resolvedUnit = unit ?? (def?.unit === 'ratio' ? 'number' : def?.unit) ?? 'number';
  const resolvedHigherIsBetter = higherIsBetter ?? def?.higherIsBetter ?? true;

  const isNumeric = typeof value === 'number';
  const animated = useAnimatedValue(isNumeric ? value : 0, isNumeric);
  const [showTip, setShowTip] = useState(false);

  const formattedValue = (() => {
    if (typeof value === 'string') return value;
    switch (resolvedUnit) {
      case 'currency_inr':
        return formatCurrencyInr(animated, compact);
      case 'percent':
        return formatPercent(animated, 1);
      case 'seconds':
        return formatDuration(animated);
      case 'rank':
        return `#${animated.toFixed(1)}`;
      default:
        return formatNumber(animated, compact);
    }
  })();

  const isPositiveDelta =
    deltaPercent !== null && (resolvedHigherIsBetter ? deltaPercent >= 0 : deltaPercent <= 0);
  const sparkData = sparkline.map((v, i) => ({ i, v }));

  const tooltipId = `kpi-tip-${metricId}-${Math.random().toString(36).slice(2, 5)}`;

  return (
    <div className="card card-hover p-4 flex flex-col justify-between gap-3 relative group">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-forest-700 dark:text-earth-300 leading-tight">
            {resolvedLabel}
          </span>
          {def && (
            <div className="relative shrink-0">
              <button
                type="button"
                onClick={() => setShowTip((s) => !s)}
                onMouseEnter={() => setShowTip(true)}
                onMouseLeave={() => setShowTip(false)}
                onFocus={() => setShowTip(true)}
                onBlur={() => setShowTip(false)}
                aria-label={`Definition of ${resolvedLabel}`}
                aria-describedby={tooltipId}
                className="text-earth-500 hover:text-forest-700 dark:text-earth-400 dark:hover:text-amberwarm-400 p-0.5 rounded-full transition-colors"
              >
                <Info className="w-3.5 h-3.5" />
              </button>
              {showTip && (
                <div
                  id={tooltipId}
                  role="tooltip"
                  className="absolute z-30 left-0 sm:left-auto sm:right-0 top-6 w-64 p-3 rounded-xl bg-forest-950 text-earth-50 shadow-soft-lg text-xs leading-relaxed border border-forest-700 pointer-events-none"
                >
                  <p className="font-semibold text-amberwarm-300 mb-1">{def.name}</p>
                  <p>{def.definition}</p>
                  <p className="mt-1.5 text-[11px] text-forest-200 font-mono">{def.formula}</p>
                </div>
              )}
            </div>
          )}
        </div>
        {deltaPercent !== null && (
          <span
            className={`inline-flex items-center gap-0.5 text-xs font-semibold px-2 py-0.5 rounded-full shrink-0 ${
              Math.abs(deltaPercent) < 0.05
                ? 'bg-earth-100 text-forest-700 dark:bg-forest-800 dark:text-earth-300'
                : isPositiveDelta
                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300'
                  : 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300'
            }`}
          >
            {Math.abs(deltaPercent) < 0.05 ? (
              <Minus className="w-3 h-3" />
            ) : deltaPercent > 0 ? (
              <TrendingUp className="w-3 h-3" />
            ) : (
              <TrendingDown className="w-3 h-3" />
            )}
            {deltaPercent > 0 ? '+' : ''}
            {deltaPercent.toFixed(1)}%
          </span>
        )}
      </div>

      <div className="flex items-end justify-between gap-2">
        <div className="min-w-0">
          <div className="text-2xl font-bold font-display text-forest-950 dark:text-earth-50 tracking-tight">
            {formattedValue}
          </div>
          {subtitle && (
            <p className="text-[11px] text-forest-600 dark:text-earth-400 mt-0.5 truncate">{subtitle}</p>
          )}
        </div>
        {sparkData.length > 2 && (
          <div className="w-20 h-9 shrink-0" aria-hidden="true">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparkData}>
                <Area
                  type="monotone"
                  dataKey="v"
                  stroke={isPositiveDelta || deltaPercent === null ? '#216544' : '#b85437'}
                  fill={isPositiveDelta || deltaPercent === null ? '#539e76' : '#b85437'}
                  fillOpacity={0.18}
                  strokeWidth={2}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {platformId && (
        <div className="pt-1 border-t border-earth-100 dark:border-forest-800/80">
          <SourceBadge platformId={platformId} compact />
        </div>
      )}
    </div>
  );
};
