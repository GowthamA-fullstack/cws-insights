import React from 'react';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  badge?: React.ReactNode;
  actions?: React.ReactNode;
}

export const PageHeader: React.FC<PageHeaderProps> = ({ title, subtitle, badge, actions }) => (
  <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
    <div>
      <div className="flex flex-wrap items-center gap-2.5">
        <h1 className="text-2xl sm:text-3xl font-bold font-display text-forest-950 dark:text-earth-50 tracking-tight">
          {title}
        </h1>
        {badge}
      </div>
      {subtitle && (
        <p className="text-sm text-forest-700 dark:text-earth-300 mt-1.5 max-w-3xl">{subtitle}</p>
      )}
    </div>
    {actions && <div className="flex flex-wrap items-center gap-2 no-print">{actions}</div>}
  </div>
);
