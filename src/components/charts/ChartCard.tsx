import React, { useRef } from 'react';
import { Download } from 'lucide-react';
import { exportContainerChartToPng } from '../../utils/exportUtils';
import { useToast } from '../../contexts/ToastContext';

interface ChartCardProps {
  title: string;
  subtitle?: string;
  badge?: React.ReactNode;
  filename?: string;
  heightClass?: string;
  hideExport?: boolean;
  children: React.ReactNode;
}

export const ChartCard: React.FC<ChartCardProps> = ({
  title,
  subtitle,
  badge,
  filename = 'cws-chart.png',
  heightClass = 'h-72',
  hideExport = false,
  children,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const { addToast } = useToast();

  const handlePng = () => {
    const ok = exportContainerChartToPng(ref.current, filename);
    if (ok) addToast('Exported PNG', `Saved ${filename}`, 'success');
    else addToast('Export unavailable', 'No chart SVG found in this card.', 'warning');
  };

  return (
    <div className="card p-5 flex flex-col gap-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-bold font-display text-forest-950 dark:text-earth-50">
              {title}
            </h3>
            {badge}
          </div>
          {subtitle && (
            <p className="text-xs text-forest-700 dark:text-earth-400 mt-0.5">{subtitle}</p>
          )}
        </div>
        {!hideExport && (
          <button
            onClick={handlePng}
            className="no-print inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-lg bg-earth-100 hover:bg-earth-200 dark:bg-forest-800 dark:hover:bg-forest-700 text-forest-800 dark:text-earth-200 transition-colors"
            title="Export chart as PNG"
            aria-label={`Export ${title} as PNG`}
          >
            <Download className="w-3 h-3" /> PNG
          </button>
        )}
      </div>
      <div ref={ref} className={`w-full ${heightClass}`}>
        {children}
      </div>
    </div>
  );
};
