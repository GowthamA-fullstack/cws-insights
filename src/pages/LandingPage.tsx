import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  UploadCloud,
  ShieldCheck,
  Clock,
  Layers,
  Sparkles,
  BookOpen,
  FileSpreadsheet,
  CheckCircle2,
  Leaf,
} from 'lucide-react';
import { PROJECT_META } from '../data/masterBrief';
import { PLATFORMS } from '../data/platforms';

export const LandingPage: React.FC = () => {
  return (
    <div className="w-full">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-forest-900 text-white">
        <div
          className="absolute inset-0 opacity-20 pointer-events-none"
          style={{
            backgroundImage:
              'radial-gradient(circle at 20% 20%, #539e76 0%, transparent 45%), radial-gradient(circle at 80% 70%, #e58311 0%, transparent 40%)',
          }}
        />
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-forest-800/90 border border-forest-700 text-xs font-medium text-amberwarm-300 mb-6">
              <Leaf className="w-3.5 h-3.5" />
              {PROJECT_META.partner} · {PROJECT_META.program}
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold font-display tracking-tight leading-[1.08]">
              {PROJECT_META.tagline}
            </h1>
            <p className="mt-6 text-base sm:text-lg text-forest-100/90 leading-relaxed max-w-2xl">
              CWS Insights replaces the manual monthly spreadsheet across 8 disconnected
              communication silos — built with zero recurring cost, automatic donor PII scrubbing,
              and effortless non-programmer maintenance that outlives student handover.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/dashboard" className="btn-amber px-6 py-3 text-base">
                Open Dashboard <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/upload"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-medium text-base transition-colors"
              >
                <UploadCloud className="w-4 h-4" /> Try CSV Upload
              </Link>
              <Link
                to="/annual-report"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-forest-100 hover:text-white font-medium text-sm transition-colors"
              >
                View TS2596 Prototype
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Problem Stats Band */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 relative z-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {PROJECT_META.problemStats.map((stat) => (
            <div key={stat.label} className="card p-5 shadow-soft-lg">
              <p className="text-3xl font-extrabold font-display text-forest-800 dark:text-amberwarm-400">
                {stat.value}
              </p>
              <p className="text-sm font-bold text-forest-950 dark:text-earth-50 mt-1">
                {stat.label}
              </p>
              <p className="text-xs text-forest-700 dark:text-earth-300 mt-1 leading-relaxed">
                {stat.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Core Principle Callout */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-16">
        <div className="card p-6 sm:p-8 bg-earth-100/70 dark:bg-forest-900 border-l-4 border-l-amberwarm-500">
          <p className="text-xs font-bold uppercase tracking-widest text-amberwarm-700 dark:text-amberwarm-400">
            Core Design Principle (Master Brief T1)
          </p>
          <blockquote className="mt-2 text-lg sm:text-xl font-medium text-forest-950 dark:text-earth-50 leading-relaxed">
            &ldquo;{PROJECT_META.coreDesignPrinciple}&rdquo;
          </blockquote>
        </div>
      </section>

      {/* How It Works — 3 Steps */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold font-display text-forest-950 dark:text-earth-50">
            How CWS Insights Works
          </h2>
          <p className="text-sm text-forest-700 dark:text-earth-300 mt-2">
            Designed so a non-programmer completes monthly reporting in minutes — zero terminal commands, zero API keys in code.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              step: '01',
              icon: Layers,
              title: 'Gather or Connect Data',
              desc: 'GA4, Search Console, and YouTube feed via zero-cost native connectors. Restricted channels (Instagram, LinkedIn, Flodesk, Razorpay) use standardized monthly CSV exports.',
            },
            {
              step: '02',
              icon: ShieldCheck,
              title: 'Auto-Scrub PII & Validate Schema',
              desc: 'Drag a CSV into the Upload Center. Donor names, emails, phones, and addresses are automatically stripped upstream, and renamed headers trigger a 1-click column mapper.',
            },
            {
              step: '03',
              icon: Sparkles,
              title: 'Monitor Actionable Insights',
              desc: 'Track funnel conversion, donation yields, and stale-data alerts on one clean dashboard with honest "Live API" vs. "Manual updated on DD/MM/YYYY" stamps.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.step} className="card card-hover p-6 relative">
                <span className="absolute top-4 right-5 text-3xl font-extrabold font-display text-earth-200 dark:text-forest-800">
                  {item.step}
                </span>
                <div className="w-11 h-11 rounded-2xl bg-forest-100 dark:bg-forest-800 flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5 text-forest-800 dark:text-amberwarm-400" />
                </div>
                <h3 className="text-base font-bold font-display text-forest-950 dark:text-earth-50">
                  {item.title}
                </h3>
                <p className="text-sm text-forest-700 dark:text-earth-300 mt-2 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Feature Highlights */}
      <section className="bg-white dark:bg-forest-900/50 border-y border-earth-200 dark:border-forest-800 py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold font-display text-forest-950 dark:text-earth-50">
                Built to Survive Handover
              </h2>
              <p className="text-sm text-forest-700 dark:text-earth-300 mt-1.5">
                Every constraint from our Task 1–4 research and Puttenahalli fieldwork is engineered into the app.
              </p>
            </div>
            <Link to="/research" className="text-sm font-semibold text-forest-800 dark:text-amberwarm-400 hover:underline inline-flex items-center gap-1">
              Read Field Research <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              { icon: ShieldCheck, title: 'Automatic PII Protection', desc: 'Drops name, email, phone, address, and payment IDs before saving. Shows a "PII removed: N columns" report.' },
              { icon: Clock, title: 'Source Freshness Badges', desc: 'Every KPI tile and chart displays "Live API Feed" or "Manual data updated on DD/MM/YYYY" with stale warnings.' },
              { icon: FileSpreadsheet, title: 'Schema Drift Detection', desc: "Detects renamed columns (e.g. 'Gross Amount' → 'Amount (INR)') with plain-language 1-click remapping." },
              { icon: BookOpen, title: 'Written Metric Definitions', desc: 'Every KPI has an info tooltip and a searchable glossary with formula, source, refresh type, and owner.' },
              { icon: CheckCircle2, title: 'Verified TS2596 Register', desc: 'Includes all 6 verified FY2024–25 Annual Report 2025 measures with printed page refs and editable Source Register.' },
              { icon: Leaf, title: 'Zero Recurring Cost', desc: 'Runs 100% client-side in browser storage (IndexedDB/localStorage) and deploys free on static hosting.' },
            ].map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title} className="card p-5">
                  <Icon className="w-5 h-5 text-forest-700 dark:text-amberwarm-400 mb-3" />
                  <h3 className="text-sm font-bold text-forest-950 dark:text-earth-50">{f.title}</h3>
                  <p className="text-xs text-forest-700 dark:text-earth-300 mt-1.5 leading-relaxed">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8 Platforms Grid */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold font-display text-forest-950 dark:text-earth-50">
            All 8 Communication Silos Unified
          </h2>
          <p className="text-sm text-forest-700 dark:text-earth-300 mt-2">
            Transparently split between zero-cost native connectors and validated monthly CSV uploads.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {PLATFORMS.map((p) => (
            <Link
              key={p.id}
              to={`/channels/${p.channelSlug}`}
              className="card card-hover p-4 flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span
                    className="w-3 h-3 rounded-full shrink-0"
                    style={{ backgroundColor: p.color }}
                  />
                  <span
                    className={`badge text-[10px] ${
                      p.connectionType === 'live_api'
                        ? 'bg-forest-100 text-forest-800 dark:bg-forest-800 dark:text-forest-200'
                        : 'bg-amberwarm-100 text-amberwarm-800 dark:bg-amberwarm-900/40 dark:text-amberwarm-200'
                    }`}
                  >
                    {p.connectionType === 'live_api' ? 'Live API' : 'Manual CSV'}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-forest-950 dark:text-earth-50">{p.name}</h3>
                <p className="text-[11px] font-medium text-forest-600 dark:text-amberwarm-400">
                  {p.category}
                </p>
                <p className="text-xs text-forest-700 dark:text-earth-300 mt-1.5 line-clamp-2">
                  {p.functionDescription}
                </p>
              </div>
              <span className="text-[11px] font-semibold text-forest-800 dark:text-earth-200 inline-flex items-center gap-1">
                Open channel <ArrowRight className="w-3 h-3" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="rounded-3xl bg-forest-800 dark:bg-forest-900 text-white p-8 sm:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-soft-lg">
          <div className="max-w-xl">
            <h2 className="text-2xl sm:text-3xl font-bold font-display">
              Ready to replace the monthly spreadsheet?
            </h2>
            <p className="text-sm text-forest-100/90 mt-2">
              Explore live interactive charts on demo data, test the PII scrubber with a sample Razorpay CSV, or review the complete handover guide.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link to="/dashboard" className="btn-amber px-6 py-3">
              Open Dashboard <ArrowRight className="w-4 h-4" />
            </Link>
            <Link to="/handover" className="btn-secondary text-forest-900 px-5 py-3">
              Handover Guide
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
