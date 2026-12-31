import React from 'react';
import { ShieldCheck, Lock, Database, CheckCircle2 } from 'lucide-react';
import { PageHeader } from '../components/common/PageHeader';

export const PrivacyPolicyPage: React.FC = () => (
  <div>
    <PageHeader
      title="Privacy Policy & DPDP Act Awareness"
      subtitle="Aggregate-only analytics by design. CWS Insights never collects, stores, transmits, or renders personal donor or subscriber details."
      badge={
        <span className="badge bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200">
          <ShieldCheck className="w-3 h-3" /> Zero-PII Architecture
        </span>
      }
    />

    <div className="space-y-5 max-w-4xl">
      {[
        {
          icon: Lock,
          title: '1. Upstream PII Stripping (Razorpay & Flodesk)',
          body: 'Raw exports from payment gateways (Razorpay) and email tools (Flodesk) frequently contain sensitive Personally Identifiable Information (PII) such as names, email addresses, phone numbers, billing addresses, PAN, and UPI IDs. CWS Insights runs a client-side PII scrubber in browser memory immediately upon file drop — matching both header names and cell-value patterns — and discards those columns BEFORE previewing or persisting any data.',
        },
        {
          icon: Database,
          title: '2. Local-Only Storage (No External Servers)',
          body: 'The MVP operates 100% client-side. Aggregated numeric counts, chart preferences, source register edits, and alert thresholds are stored inside your own browser (IndexedDB with localStorage fallback). No analytics tracking cookies, third-party ad pixels, or external telemetry servers are used.',
        },
        {
          icon: ShieldCheck,
          title: '3. Alignment with India’s DPDP Act',
          body: 'In keeping with the Digital Personal Data Protection (DPDP) Act principles emphasized in our field research interviews, data minimization and purpose limitation are enforced technically rather than left to manual staff scrubbing alone.',
        },
        {
          icon: CheckCircle2,
          title: '4. Zero Credentials in Code',
          body: 'No API keys, client secrets, database passwords, or OAuth tokens are embedded anywhere in this repository or client bundle. Optional Google Sheets staging links use published read-only CSV URLs containing strictly aggregated, anonymized figures.',
        },
      ].map((sec) => {
        const Icon = sec.icon;
        return (
          <div key={sec.title} className="card p-6">
            <div className="flex items-center gap-2 text-forest-800 dark:text-amberwarm-400 mb-2">
              <Icon className="w-5 h-5" />
              <h2 className="text-base font-bold font-display text-forest-950 dark:text-earth-50">
                {sec.title}
              </h2>
            </div>
            <p className="text-sm text-forest-800 dark:text-earth-200 leading-relaxed">{sec.body}</p>
          </div>
        );
      })}
    </div>
  </div>
);
