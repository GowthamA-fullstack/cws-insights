import React from 'react';
import { CheckCircle2, CalendarClock } from 'lucide-react';
import { PageHeader } from '../components/common/PageHeader';
import { PROJECT_META, ROADMAP_PHASES } from '../data/masterBrief';

export const RoadmapPage: React.FC = () => {
  return (
    <div>
      <PageHeader
        title="90-Day Implementation Roadmap"
        subtitle="Phased delivery plan moving from KPI alignment and data mapping through connectors, testing, privacy audits, and full CWS handover."
      />

      {/* Horizontal Progress Bar */}
      <div className="card p-5 mb-8">
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {ROADMAP_PHASES.map((phase, idx) => (
            <div
              key={phase.days}
              className="p-3 rounded-xl bg-earth-50 dark:bg-forest-950 border border-earth-200 dark:border-forest-800"
            >
              <span className="text-[11px] font-bold text-amberwarm-600 dark:text-amberwarm-400">
                Phase {idx + 1} · {phase.days}
              </span>
              <p className="text-xs font-bold text-forest-950 dark:text-earth-50 mt-0.5">{phase.title}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Detailed Phase Timeline */}
      <div className="space-y-5 mb-8">
        {ROADMAP_PHASES.map((phase, idx) => (
          <div key={phase.days} className="card p-6 flex flex-col md:flex-row gap-5">
            <div className="md:w-52 shrink-0">
              <span className="inline-flex items-center gap-1.5 badge bg-forest-800 text-amberwarm-300 px-3 py-1">
                <CalendarClock className="w-3.5 h-3.5" /> {phase.days}
              </span>
              <h2 className="text-lg font-bold font-display text-forest-950 dark:text-earth-50 mt-2">
                {idx + 1}. {phase.title}
              </h2>
              <p className="text-xs text-forest-700 dark:text-earth-400 mt-1">{phase.summary}</p>
            </div>
            <div className="flex-1 md:border-l border-earth-200 dark:border-forest-800 md:pl-6">
              <ul className="space-y-2 text-xs text-forest-800 dark:text-earth-200">
                {phase.deliverables.map((d) => (
                  <li key={d} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-xs font-semibold text-forest-900 dark:text-amberwarm-300 bg-earth-100 dark:bg-forest-950 px-3 py-2 rounded-xl inline-block">
                Exit Milestone: {phase.milestone}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Definition of Done */}
      <div className="card p-6 bg-forest-900 text-white border-0">
        <p className="text-xs font-bold uppercase tracking-widest text-amberwarm-300">
          ProjeX Definition of Done (90 Days)
        </p>
        <blockquote className="mt-2 text-base sm:text-lg leading-relaxed text-forest-50">
          &ldquo;{PROJECT_META.definitionOfDone}&rdquo;
        </blockquote>
      </div>
    </div>
  );
};
