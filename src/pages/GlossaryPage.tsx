import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, BookOpen } from 'lucide-react';
import { METRIC_DEFINITIONS } from '../data/metrics';
import { PageHeader } from '../components/common/PageHeader';

export const GlossaryPage: React.FC = () => {
  const [params] = useSearchParams();
  const [query, setQuery] = useState(params.get('q') ?? '');
  const [category, setCategory] = useState('All');

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(METRIC_DEFINITIONS.map((m) => m.category)))],
    []
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return METRIC_DEFINITIONS.filter((m) => {
      if (category !== 'All' && m.category !== category) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.definition.toLowerCase().includes(q) ||
        m.formula.toLowerCase().includes(q) ||
        m.source.toLowerCase().includes(q) ||
        m.owner.toLowerCase().includes(q)
      );
    });
  }, [query, category]);

  return (
    <div>
      <PageHeader
        title="Metric Definitions (Glossary)"
        subtitle="Standardized written definitions eliminate conflicting interpretations across outreach, fundraising, and leadership reviews."
        badge={
          <span className="badge bg-forest-100 text-forest-800 dark:bg-forest-800 dark:text-forest-200">
            <BookOpen className="w-3 h-3" /> {METRIC_DEFINITIONS.length} Defined Metrics
          </span>
        }
      />

      <div className="card p-4 mb-6 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-earth-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search metric name, formula, source, or owner..."
            className="input-field pl-9"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="input-field sm:w-56"
          aria-label="Filter metrics by category"
        >
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((m) => (
          <div key={m.id} className="card card-hover p-5 flex flex-col justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-amberwarm-600 dark:text-amberwarm-400">
                  {m.category}
                </span>
                <span
                  className={`badge text-[10px] ${
                    m.refreshType === 'Live API Feed'
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200'
                      : m.refreshType === 'Derived'
                        ? 'bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-200'
                        : 'bg-amberwarm-100 text-amberwarm-800 dark:bg-amberwarm-900/40 dark:text-amberwarm-200'
                  }`}
                >
                  {m.refreshType}
                </span>
              </div>
              <h2 className="text-base font-bold font-display text-forest-950 dark:text-earth-50">
                {m.name}
              </h2>
              <p className="text-xs text-forest-800 dark:text-earth-200 mt-1.5 leading-relaxed">
                {m.definition}
              </p>
            </div>
            <div className="pt-3 border-t border-earth-100 dark:border-forest-800 space-y-1 text-[11px]">
              <p className="font-mono bg-earth-50 dark:bg-forest-950 px-2.5 py-1.5 rounded-lg text-forest-900 dark:text-amberwarm-200">
                {m.formula}
              </p>
              <div className="flex flex-wrap justify-between gap-2 text-earth-600 dark:text-earth-400 pt-1">
                <span>Source: {m.source}</span>
                <span>Owner: {m.owner}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="card p-8 text-center text-sm text-earth-600 dark:text-earth-400">
          No metrics match &ldquo;{query}&rdquo;.
        </div>
      )}
    </div>
  );
};
