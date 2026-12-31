import React from 'react';
import { Leaf, MapPin, Award, Users } from 'lucide-react';
import { PageHeader } from '../components/common/PageHeader';
import { PROJECT_META, TEAM_MEMBERS } from '../data/masterBrief';

export const AboutPage: React.FC = () => {
  return (
    <div>
      <PageHeader
        title="About & Project Team"
        subtitle={`${PROJECT_META.program} · Partner: ${PROJECT_META.partner} (${PROJECT_META.location})`}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-2 card p-6">
          <div className="flex items-center gap-2 text-forest-800 dark:text-amberwarm-400 mb-2">
            <Leaf className="w-5 h-5" />
            <h2 className="text-base font-bold font-display">Partner Organization: {PROJECT_META.partner}</h2>
          </div>
          <p className="text-sm text-forest-800 dark:text-earth-200 leading-relaxed">
            The Centre for Wildlife Studies (CWS) is a pioneering Bengaluru-based non-profit research and conservation organization with over four decades of rigorous field intervention. Its Media and Outreach team designated the Communications Analytics Dashboard as their top first priority to connect science and conservation with public support and donor fundraising.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
            {PROJECT_META.cwsPrograms.map((p) => (
              <div key={p.name} className="p-3.5 rounded-xl bg-earth-50 dark:bg-forest-950 border border-earth-200 dark:border-forest-800">
                <p className="text-xs font-bold text-forest-950 dark:text-amberwarm-300">{p.name}</p>
                <p className="text-xs text-forest-700 dark:text-earth-300 mt-1">{p.detail}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-6 flex flex-col justify-between gap-4 bg-forest-900 text-white border-0">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-amberwarm-300">
              <Award className="w-5 h-5" />
              <span className="text-xs font-bold uppercase tracking-wider">Project Context</span>
            </div>
            <h3 className="text-xl font-bold font-display">{PROJECT_META.program}</h3>
            <p className="text-xs text-forest-100 leading-relaxed">
              Submission standard: ProjeX Deliverables T1–T4 + TS2596 Prototype + Final Pitch.
            </p>
            <div className="flex items-start gap-2 text-xs text-forest-100 pt-2">
              <MapPin className="w-4 h-4 text-amberwarm-300 shrink-0 mt-0.5" />
              <span>Field research site: {PROJECT_META.fieldLocation}</span>
            </div>
          </div>
          <p className="text-[11px] text-forest-200 pt-3 border-t border-forest-700">
            Contact: {PROJECT_META.contactLabel}
          </p>
        </div>
      </div>

      {/* 6 Team Members */}
      <h2 className="text-lg font-bold font-display mb-4 flex items-center gap-2">
        <Users className="w-5 h-5 text-forest-700 dark:text-amberwarm-400" />
        Student Team Members (6)
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {TEAM_MEMBERS.map((m) => {
          const initials = m.name
            .split(' ')
            .map((part) => part[0])
            .slice(0, 2)
            .join('');
          return (
            <div key={m.name} className="card card-hover p-5 flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-11 h-11 rounded-2xl bg-forest-800 text-amberwarm-300 font-display font-bold flex items-center justify-center text-sm shrink-0">
                    {initials}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-forest-950 dark:text-earth-50">{m.name}</h3>
                    <p className="text-xs text-forest-700 dark:text-amberwarm-400">{m.focus}</p>
                  </div>
                </div>
                <p className="text-xs text-forest-800 dark:text-earth-200 leading-relaxed">
                  {m.learning}
                </p>
              </div>
              <div className="pt-3 border-t border-earth-100 dark:border-forest-800 space-y-1 text-[11px]">
                <p className="text-earth-600 dark:text-earth-400">
                  <strong>Impact:</strong> {m.impact}
                </p>
                <p className="font-mono text-[10px] text-forest-700 dark:text-forest-300 truncate">
                  Ref: {m.resource}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
