import React from 'react';
import { ArrowRight, Radio, FileSpreadsheet, ShieldCheck, BarChart3, Server, Zap } from 'lucide-react';
import { PageHeader } from '../components/common/PageHeader';
import { ARCHITECTURE_MATRIX } from '../data/masterBrief';

export const ArchitecturePage: React.FC = () => {
  return (
    <div>
      <PageHeader
        title="Solution Architecture (Task 4)"
        subtitle="Comparing three concrete engineering paths — prioritizing zero recurring cost, PII protection, and post-handover survival over maximum automation."
      />

      {/* Recommended Approach 1 Visual Pipeline Diagram */}
      <section className="card p-6 mb-8 border-2 border-forest-600/30 dark:border-forest-600">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
          <div>
            <span className="badge bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200 mb-1.5">
              Recommended · ₹0 Recurring Cost
            </span>
            <h2 className="text-lg font-bold font-display text-forest-950 dark:text-earth-50">
              Approach 1: Hybrid Looker Studio + Validated Google Sheets Staging
            </h2>
          </div>
        </div>

        {/* Diagram Flow */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 items-stretch">
          {/* Tier 1: Sources */}
          <div className="space-y-3">
            <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800">
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-900 dark:text-emerald-200 mb-1.5">
                <Radio className="w-4 h-4" /> Native Live Sources
              </div>
              <ul className="text-xs space-y-1 text-emerald-800 dark:text-emerald-300">
                <li>• Google Analytics 4 (GA4)</li>
                <li>• Google Search Console</li>
                <li>• YouTube Studio / Analytics</li>
              </ul>
            </div>
            <div className="p-4 rounded-2xl bg-amberwarm-50 dark:bg-amberwarm-900/20 border border-amberwarm-200 dark:border-amberwarm-800">
              <div className="flex items-center gap-2 text-xs font-bold text-amberwarm-900 dark:text-amberwarm-200 mb-1.5">
                <FileSpreadsheet className="w-4 h-4" /> Manual CSV Sources
              </div>
              <ul className="text-xs space-y-1 text-amberwarm-800 dark:text-amberwarm-300">
                <li>• Instagram & LinkedIn</li>
                <li>• Flodesk (Newsletter)</li>
                <li>• Razorpay (Donations)</li>
                <li>• Campaign Initiatives</li>
              </ul>
            </div>
          </div>

          {/* Tier 2: Staging & Validation */}
          <div className="p-5 rounded-2xl bg-earth-100 dark:bg-forest-950 border border-earth-300 dark:border-forest-700 flex flex-col justify-center">
            <div className="flex items-center gap-2 text-xs font-bold text-forest-900 dark:text-amberwarm-300 mb-2">
              <ShieldCheck className="w-4 h-4" /> Staging & Sanitization Layer
            </div>
            <p className="text-xs text-forest-800 dark:text-earth-200 leading-relaxed">
              Google Sheets staging tabs (or this app&rsquo;s client-side IndexedDB staging store):
            </p>
            <ul className="text-[11px] mt-2 space-y-1 text-forest-700 dark:text-earth-300">
              <li>✓ Automated header validation (drift check)</li>
              <li>✓ Upstream PII stripping (name, email, phone, address)</li>
              <li>✓ Aggregated sums, counts & UTM attribution only</li>
            </ul>
            <div className="hidden lg:flex items-center gap-1 text-[10px] font-semibold text-forest-700 dark:text-amberwarm-400 mt-3">
              Flows into dashboard <ArrowRight className="w-3 h-3" />
            </div>
          </div>

          {/* Tier 3: Visual Dashboard */}
          <div className="p-5 rounded-2xl bg-forest-800 text-white flex flex-col justify-center">
            <div className="flex items-center gap-2 text-xs font-bold text-amberwarm-300 mb-2">
              <BarChart3 className="w-4 h-4" /> Presentation Layer
            </div>
            <p className="text-xs text-forest-100 leading-relaxed">
              Google Looker Studio + CWS Insights static web dashboard:
            </p>
            <ul className="text-[11px] mt-2 space-y-1 text-forest-100/90">
              <li>• Live vs. Manual DD/MM/YYYY badges</li>
              <li>• Written metric tooltips & glossary</li>
              <li>• Alerts for stale data & donation drops</li>
              <li>• Print-friendly PDF monthly report</li>
            </ul>
          </div>

          {/* Tier 4: Hosting & Handover */}
          <div className="p-5 rounded-2xl bg-earth-50 dark:bg-forest-900 border border-earth-200 dark:border-forest-700 flex flex-col justify-center">
            <p className="text-xs font-bold text-forest-950 dark:text-earth-50 mb-2">
              Hosting & Cost Summary
            </p>
            <ul className="text-xs space-y-1.5 text-forest-800 dark:text-earth-200">
              <li><strong>Looker Studio:</strong> ₹0 (free)</li>
              <li><strong>Sheets / Drive:</strong> ₹0 (existing)</li>
              <li><strong>Native Connectors:</strong> ₹0</li>
              <li><strong>Dedicated Servers:</strong> None</li>
              <li><strong>Access Control:</strong> Google IAM</li>
            </ul>
            <p className="text-[10px] text-earth-600 dark:text-earth-400 mt-3 pt-2 border-t border-earth-200 dark:border-forest-800">
              Caveat: paid connectors or higher quotas may change costs.
            </p>
          </div>
        </div>
      </section>

      {/* Alternatives: Approach 2 & 3 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="card p-6">
          <div className="flex items-center gap-2 text-amberwarm-600 dark:text-amberwarm-400 mb-2">
            <Zap className="w-5 h-5" />
            <span className="text-xs font-bold uppercase tracking-wider">Future Option · ₹0</span>
          </div>
          <h3 className="text-base font-bold font-display">
            Approach 2: Google Apps Script Webhook + Looker Studio
          </h3>
          <p className="text-xs text-forest-700 dark:text-earth-300 mt-2 leading-relaxed">
            A serverless Google Apps Script Web App receives real-time Razorpay donation webhooks, extracts only amount, date, and campaign tag, instantly drops all customer PII, and appends aggregates to Google Sheets. Flodesk and social remain manual CSV uploads.
          </p>
          <p className="text-xs text-forest-900 dark:text-earth-100 mt-3 p-3 rounded-xl bg-earth-50 dark:bg-forest-950">
            <strong>Trade-off:</strong> Real-time donation tracking, but requires initial webhook endpoint verification and script quota monitoring during donation spikes.
          </p>
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-2 text-red-600 dark:text-red-400 mb-2">
            <Server className="w-5 h-5" />
            <span className="text-xs font-bold uppercase tracking-wider">Not Recommended for Handover</span>
          </div>
          <h3 className="text-base font-bold font-display">
            Approach 3: PostgreSQL + Python ETL + Metabase (Docker)
          </h3>
          <p className="text-xs text-forest-700 dark:text-earth-300 mt-2 leading-relaxed">
            Enterprise-style pipeline with relational PostgreSQL, Python cron scripts in Docker, and Metabase/Superset visualization. Supports granular SQL and multi-touch attribution.
          </p>
          <p className="text-xs text-red-800 dark:text-red-200 mt-3 p-3 rounded-xl bg-red-50 dark:bg-red-900/20">
            <strong>Critical risk:</strong> ₹1,500–₹3,500/mo cloud VPS hosting + requires an on-staff engineer to patch SSL certs and expired 60-day social API tokens.
          </p>
        </div>
      </div>

      {/* Exact Comparison Matrix */}
      <div className="card p-6 overflow-hidden">
        <h2 className="text-base font-bold font-display mb-4">Solution Comparison Matrix</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-earth-200 dark:border-forest-800 uppercase tracking-wider text-forest-700 dark:text-earth-300">
                <th className="py-3 px-3">Evaluation Vector</th>
                <th className="py-3 px-3">Status Quo (Spreadsheet)</th>
                <th className="py-3 px-3 bg-emerald-50/70 dark:bg-emerald-900/20 text-emerald-900 dark:text-emerald-200">
                  Approach 1: Hybrid Looker (Rec.)
                </th>
                <th className="py-3 px-3">Approach 2: Apps Script Webhook</th>
                <th className="py-3 px-3">Approach 3: Postgres + Metabase</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-earth-100 dark:divide-forest-800/60">
              {ARCHITECTURE_MATRIX.map((row) => (
                <tr key={row.vector}>
                  <td className="py-3 px-3 font-bold">{row.vector}</td>
                  <td className="py-3 px-3">{row.statusQuo}</td>
                  <td className="py-3 px-3 bg-emerald-50/70 dark:bg-emerald-900/20 font-semibold text-emerald-900 dark:text-emerald-200">
                    {row.approach1}
                  </td>
                  <td className="py-3 px-3">{row.approach2}</td>
                  <td className="py-3 px-3">{row.approach3}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
