import React from 'react';

export const SkeletonCard: React.FC<{ className?: string }> = ({ className = 'h-28' }) => (
  <div
    className={`animate-pulse rounded-2xl bg-earth-200/70 dark:bg-forest-800/70 ${className}`}
    aria-hidden="true"
  />
);
