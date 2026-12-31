import React from 'react';
import { Link } from 'react-router-dom';
import { UploadCloud, Database } from 'lucide-react';

interface EmptyStateProps {
  title?: string;
  description?: string;
  actionLabel?: string;
  actionTo?: string;
  compact?: boolean;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title = 'No data available for this source yet',
  description = 'Rather than displaying misleading zeros, CWS Insights waits for a real CSV upload or demo data mode.',
  actionLabel = 'Go to Data Upload Center',
  actionTo = '/upload',
  compact = false,
}) => {
  return (
    <div
      className={`card ${compact ? 'p-5' : 'p-10'} text-center flex flex-col items-center justify-center gap-3 border-dashed`}
    >
      <div className="w-11 h-11 rounded-2xl bg-earth-100 dark:bg-forest-800 flex items-center justify-center">
        <Database className="w-5 h-5 text-forest-700 dark:text-amberwarm-400" />
      </div>
      <div className="max-w-md">
        <h3 className="text-sm font-semibold text-forest-950 dark:text-earth-50">{title}</h3>
        <p className="text-xs text-forest-700 dark:text-earth-300 mt-1">{description}</p>
      </div>
      <Link to={actionTo} className="btn-primary text-xs py-2 px-3.5 mt-1">
        <UploadCloud className="w-3.5 h-3.5" />
        {actionLabel}
      </Link>
    </div>
  );
};
