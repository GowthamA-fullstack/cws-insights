import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, ArrowRight, BookOpen, Compass } from 'lucide-react';
import { NAV_ITEMS } from './navConfig';
import { METRIC_DEFINITIONS } from '../../data/metrics';

interface GlobalSearchModalProps {
  open: boolean;
  onClose: () => void;
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({ open, onClose }) => {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (open) window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const { pages, metrics } = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matchedPages = NAV_ITEMS.filter(
      (n) =>
        !q ||
        n.label.toLowerCase().includes(q) ||
        n.group.toLowerCase().includes(q) ||
        (n.keywords ?? '').toLowerCase().includes(q)
    ).slice(0, 6);

    const matchedMetrics = METRIC_DEFINITIONS.filter(
      (m) =>
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.definition.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q)
    ).slice(0, 6);

    return { pages: matchedPages, metrics: matchedMetrics };
  }, [query]);

  if (!open) return null;

  const go = (to: string) => {
    navigate(to);
    setQuery('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 bg-forest-950/60 backdrop-blur-sm p-4 no-print"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Global search"
    >
      <div
        className="card max-w-xl w-full overflow-hidden shadow-soft-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3 border-b border-earth-200 dark:border-forest-800">
          <Search className="w-4 h-4 text-earth-500 shrink-0" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search pages, metrics, glossary, channels..."
            className="flex-1 bg-transparent text-sm text-forest-950 dark:text-earth-50 placeholder:text-earth-500 outline-none"
          />
          <button
            onClick={onClose}
            aria-label="Close search"
            className="p-1 rounded-lg hover:bg-earth-100 dark:hover:bg-forest-800 text-earth-500"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto p-3 space-y-4">
          {pages.length > 0 && (
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-earth-500 px-2 mb-1.5 flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5" /> Pages
              </p>
              <div className="space-y-0.5">
                {pages.map((p) => {
                  const Icon = p.icon;
                  return (
                    <button
                      key={p.to}
                      onClick={() => go(p.to)}
                      className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl hover:bg-forest-50 dark:hover:bg-forest-800 text-left text-sm transition-colors"
                    >
                      <span className="flex items-center gap-2.5 text-forest-900 dark:text-earth-100">
                        <Icon className="w-4 h-4 text-forest-600 dark:text-amberwarm-400" />
                        <span className="font-medium">{p.label}</span>
                        <span className="text-xs text-earth-500">{p.group}</span>
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-earth-400" />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {metrics.length > 0 && (
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-earth-500 px-2 mb-1.5 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5" /> Metrics & Glossary
              </p>
              <div className="space-y-0.5">
                {metrics.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => go(`/glossary?q=${encodeURIComponent(m.name)}`)}
                    className="w-full px-3 py-2 rounded-xl hover:bg-forest-50 dark:hover:bg-forest-800 text-left transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-forest-900 dark:text-earth-100">
                        {m.name}
                      </span>
                      <span className="text-[11px] text-earth-500">{m.category}</span>
                    </div>
                    <p className="text-xs text-forest-700 dark:text-earth-300 line-clamp-1 mt-0.5">
                      {m.definition}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {pages.length === 0 && metrics.length === 0 && (
            <p className="text-sm text-center py-6 text-earth-500">
              No matching pages or metrics found for &ldquo;{query}&rdquo;.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
