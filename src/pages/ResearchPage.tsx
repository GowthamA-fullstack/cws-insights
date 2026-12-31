import React, { useState } from 'react';
import { Quote, MapPin, ShieldCheck, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { PageHeader } from '../components/common/PageHeader';
import {
  CASE_STUDIES,
  CRITICAL_GAP_NOTES,
  INTERVIEW_QUESTIONS,
  INTERVIEW_QUOTES,
  OPEN_QUESTIONS_CWS,
  PROJECT_META,
  STAKEHOLDER_MAP,
  TEAM_MEMBERS,
  TOOL_BENCHMARKS,
  WHAT_WE_LEARNT,
} from '../data/masterBrief';

export const ResearchPage: React.FC = () => {
  const [tab, setTab] = useState<'t1' | 't2' | 't3'>('t2');

  return (
    <div>
      <PageHeader
        title="Research & Evidence (Tasks 1–3)"
        subtitle="Primary field research at Puttenahalli Lake / Bird Sanctuary (Bengaluru), stakeholder analysis, tool benchmarking, and real-world case studies from the ASIP Master Brief."
      />

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 mb-6">
        {[
          { id: 't1' as const, label: 'T1: Problem Brief & Stakeholders' },
          { id: 't2' as const, label: 'T2: 10 Field Interviews & Learnings' },
          { id: 't3' as const, label: 'T3: Tool Benchmark & Case Studies' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
              tab === t.id
                ? 'bg-forest-800 text-white shadow-sm'
                : 'bg-white dark:bg-forest-900 border border-earth-200 dark:border-forest-700 text-forest-800 dark:text-earth-200 hover:border-forest-400'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: Problem Brief */}
      {tab === 't1' && (
        <div className="space-y-6">
          <div className="card p-6 border-l-4 border-l-forest-700">
            <h2 className="text-base font-bold font-display mb-2">Executive Summary & CWS Context</h2>
            <p className="text-sm text-forest-800 dark:text-earth-200 leading-relaxed">
              The Centre for Wildlife Studies (CWS) is a Bengaluru-based non-profit research and conservation organization with over four decades of rigorous field intervention. The Media and Outreach team connects science and conservation with public support, awareness campaigns, and donor fundraising — currently fragmented across 8 disconnected platforms.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-4">
              {PROJECT_META.cwsPrograms.map((prog) => (
                <div key={prog.name} className="p-3 rounded-xl bg-earth-50 dark:bg-forest-950">
                  <p className="text-xs font-bold text-forest-900 dark:text-amberwarm-300">{prog.name}</p>
                  <p className="text-[11px] text-forest-700 dark:text-earth-300 mt-1">{prog.detail}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="card p-6">
            <h2 className="text-base font-bold font-display mb-3">Comprehensive Stakeholder Map</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-earth-200 dark:border-forest-800 uppercase tracking-wider text-forest-700 dark:text-earth-300">
                    <th className="py-2.5 px-3">Stakeholder Group</th>
                    <th className="py-2.5 px-3">Primary Role</th>
                    <th className="py-2.5 px-3">Needs & Objectives</th>
                    <th className="py-2.5 px-3">Pain Points & Risks</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-earth-100 dark:divide-forest-800/60">
                  {STAKEHOLDER_MAP.map((s) => (
                    <tr key={s.group} className="align-top">
                      <td className="py-3 px-3 font-bold min-w-[140px]">{s.group}</td>
                      <td className="py-3 px-3 min-w-[130px]">{s.role}</td>
                      <td className="py-3 px-3 min-w-[200px]">{s.needs}</td>
                      <td className="py-3 px-3 min-w-[200px] text-forest-800 dark:text-earth-200">{s.painPoints}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card p-5">
              <h3 className="text-sm font-bold font-display mb-3">Open Questions for CWS (Post-M1 Agenda)</h3>
              <ul className="space-y-2 text-xs text-forest-800 dark:text-earth-200 list-disc pl-5">
                {OPEN_QUESTIONS_CWS.map((q) => (
                  <li key={q}>{q}</li>
                ))}
              </ul>
            </div>

            <div className="card p-5">
              <h3 className="text-sm font-bold font-display mb-3">Formal Research Log (All 6 Members)</h3>
              <div className="space-y-2.5">
                {TEAM_MEMBERS.map((m) => (
                  <div key={m.name} className="p-2.5 rounded-xl bg-earth-50 dark:bg-forest-950 text-xs">
                    <div className="flex flex-wrap justify-between gap-1">
                      <span className="font-bold text-forest-950 dark:text-earth-50">{m.name}</span>
                      <span className="font-mono text-[10px] text-forest-700 dark:text-amberwarm-400">{m.resource}</span>
                    </div>
                    <p className="text-[11px] text-forest-700 dark:text-earth-300 mt-1">{m.learning}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Field Interviews */}
      {tab === 't2' && (
        <div className="space-y-6">
          <div className="card p-5 flex flex-wrap items-start gap-3 bg-forest-50 dark:bg-forest-900 border-forest-200 dark:border-forest-700">
            <MapPin className="w-5 h-5 text-forest-700 dark:text-amberwarm-400 shrink-0 mt-0.5" />
            <div className="text-xs text-forest-800 dark:text-earth-200 leading-relaxed">
              <p className="font-bold text-sm text-forest-950 dark:text-earth-50">
                Field Location: {PROJECT_META.fieldLocation}
              </p>
              <p className="mt-1">
                Conducted following Milestone 1 ethics & conservation protocols (zero disturbance to bird habitats, consent before photographs, zero unaccompanied minors, strict exclusion of personal contact details). Speaker identities are intentionally anonymized as in the source document.
              </p>
            </div>
          </div>

          {/* 10 Verbatim Quote Cards */}
          <div>
            <h2 className="text-base font-bold font-display mb-3">
              Master Field Interview Log (10 Verbatim Quotes & Operational Costs)
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {INTERVIEW_QUOTES.map((item) => (
                <div key={item.id} className="card card-hover p-5 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="badge bg-forest-100 text-forest-800 dark:bg-forest-800 dark:text-forest-200 text-[10px]">
                        {item.theme}
                      </span>
                      <Quote className="w-4 h-4 text-amberwarm-500" />
                    </div>
                    <blockquote className="text-sm text-forest-950 dark:text-earth-50 leading-relaxed italic">
                      &ldquo;{item.quote}&rdquo;
                    </blockquote>
                  </div>
                  <div className="pt-3 border-t border-earth-100 dark:border-forest-800 space-y-1">
                    <p className="text-[11px] font-semibold text-amberwarm-700 dark:text-amberwarm-400">
                      Operational Cost & Impact: <span className="font-normal text-forest-800 dark:text-earth-200">{item.cost}</span>
                    </p>
                    <p className="text-[10px] text-earth-500">{item.label}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* What We Learnt */}
          <div className="card p-6">
            <h2 className="text-base font-bold font-display mb-4 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-forest-700 dark:text-amberwarm-400" />
              What We Learnt: Synthesis of Field Findings
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {WHAT_WE_LEARNT.map((l) => (
                <div key={l.title} className="p-4 rounded-xl bg-earth-50 dark:bg-forest-950 border border-earth-200 dark:border-forest-800">
                  <h3 className="text-xs font-bold text-forest-900 dark:text-amberwarm-300">{l.title}</h3>
                  <p className="text-xs text-forest-700 dark:text-earth-300 mt-1.5 leading-relaxed">{l.body}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Q1-Q8 Structured Questionnaire */}
          <div className="card p-6">
            <h2 className="text-base font-bold font-display mb-3">Structured Interview Questionnaire (Q1–Q8)</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {INTERVIEW_QUESTIONS.map((q) => (
                <div key={q.code} className="p-3 rounded-xl bg-earth-50 dark:bg-forest-950 text-xs">
                  <span className="font-bold text-forest-800 dark:text-amberwarm-400">{q.code} ({q.topic}):</span>{' '}
                  <span className="text-forest-800 dark:text-earth-200">{q.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Benchmark & Case Studies */}
      {tab === 't3' && (
        <div className="space-y-6">
          <div className="card p-5 overflow-hidden">
            <h2 className="text-base font-bold font-display mb-3">
              Comprehensive Tool & Workflow Comparison Table
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-earth-200 dark:border-forest-800 uppercase tracking-wider text-forest-700 dark:text-earth-300">
                    <th className="py-2.5 px-3">Solution</th>
                    <th className="py-2.5 px-3">Recurring Cost</th>
                    <th className="py-2.5 px-3">API Capability</th>
                    <th className="py-2.5 px-3">Maintenance</th>
                    <th className="py-2.5 px-3">Donor PII</th>
                    <th className="py-2.5 px-3">Handover Viability</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-earth-100 dark:divide-forest-800/60">
                  {TOOL_BENCHMARKS.map((row) => (
                    <tr
                      key={row.solution}
                      className={`align-top ${
                        row.rating === 'Recommended'
                          ? 'bg-emerald-50/70 dark:bg-emerald-900/15'
                          : ''
                      }`}
                    >
                      <td className="py-3 px-3 font-bold min-w-[170px]">
                        {row.solution}
                        <span
                          className={`mt-1 block w-fit badge text-[10px] ${
                            row.rating === 'Recommended'
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200'
                              : 'bg-earth-200 text-forest-800 dark:bg-forest-800 dark:text-earth-200'
                          }`}
                        >
                          {row.rating}
                        </span>
                      </td>
                      <td className="py-3 px-3 min-w-[130px]">{row.cost}</td>
                      <td className="py-3 px-3 min-w-[160px]">{row.api}</td>
                      <td className="py-3 px-3 min-w-[150px]">{row.maintenance}</td>
                      <td className="py-3 px-3 min-w-[150px]">{row.pii}</td>
                      <td className="py-3 px-3 min-w-[160px] font-medium">{row.handover}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Case Studies */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {CASE_STUDIES.map((cs) => (
              <div
                key={cs.id}
                className={`card p-6 border-t-4 ${
                  cs.outcome === 'Success Model' ? 'border-t-emerald-600' : 'border-t-red-500'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span
                    className={`badge text-[10px] ${
                      cs.outcome === 'Success Model'
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200'
                        : 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-200'
                    }`}
                  >
                    {cs.outcome === 'Success Model' ? (
                      <CheckCircle2 className="w-3 h-3" />
                    ) : (
                      <AlertTriangle className="w-3 h-3" />
                    )}
                    {cs.outcome}
                  </span>
                  <span className="text-[11px] text-earth-500">{cs.context}</span>
                </div>
                <h3 className="text-base font-bold font-display">{cs.title}</h3>
                <div className="mt-3 space-y-2 text-xs text-forest-800 dark:text-earth-200 leading-relaxed">
                  <p><strong>Architecture:</strong> {cs.architecture}</p>
                  <p><strong>What happened:</strong> {cs.whatHappened}</p>
                  <p className="p-3 rounded-xl bg-earth-50 dark:bg-forest-950">
                    <strong>Direct Lesson for CWS:</strong> {cs.lesson}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Critical Gap Notes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {CRITICAL_GAP_NOTES.map((g) => (
              <div key={g.title} className="card p-4">
                <h3 className="text-xs font-bold text-forest-950 dark:text-earth-50">{g.title}</h3>
                <p className="text-[11px] text-forest-700 dark:text-earth-300 mt-1.5 leading-relaxed">{g.detail}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
