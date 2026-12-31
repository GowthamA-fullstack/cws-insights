import React from 'react';
import { Link } from 'react-router-dom';
import { HelpCircle, ArrowRight } from 'lucide-react';
import { PageHeader } from '../components/common/PageHeader';

const FAQS = [
  {
    q: 'Are the numbers on the dashboard real CWS numbers right now?',
    a: 'No — all time-series figures across GA4, Search Console, Instagram, LinkedIn, YouTube, Flodesk, Razorpay, and Campaigns are clearly labelled "Demo data (seeded)". The only verified historical CWS figures are the 6 measures on the Annual Report Prototype (TS2596) page, transcribed directly from the CWS Annual Report 2025 – Rewild India.',
  },
  {
    q: 'How do I test PII scrubbing and schema drift detection?',
    a: 'Go to Data Upload Center and click "Download Test Dirty CSV (PII + Drift)". Drag that downloaded file back into the dropzone. You will immediately see "PII removed: 4 columns" and a 1-click prompt mapping "Amount (INR)" → "gross_amount".',
  },
  {
    q: 'Does CWS Insights cost anything to host or run?',
    a: '₹0 recurring software cost. The static web app deploys free to Vercel, Netlify, or GitHub Pages, and the recommended Looker Studio + Google Sheets staging architecture operates completely inside existing Google accounts.',
  },
  {
    q: 'What is the difference between Admin and Viewer demo roles?',
    a: 'Admin can import CSV files, edit/add Source Register entries, and modify settings. Viewer is read-only for trustees or leadership browsing charts and reports. Switch roles anytime via the user menu.',
  },
  {
    q: 'Where can I find the full monthly routine for non-programmers?',
    a: 'Open the Handover Guide page for the 5-step routine, interactive monthly checklist, and troubleshooting FAQ.',
  },
];

export const HelpPage: React.FC = () => (
  <div>
    <PageHeader
      title="Help & FAQ"
      subtitle="Quick answers for outreach staff, trustees, and future maintainers."
    />

    <div className="space-y-4 max-w-4xl">
      {FAQS.map((item) => (
        <div key={item.q} className="card p-5">
          <h2 className="text-sm font-bold text-forest-950 dark:text-earth-50 flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-forest-700 dark:text-amberwarm-400 shrink-0" />
            {item.q}
          </h2>
          <p className="text-xs text-forest-700 dark:text-earth-300 mt-2 leading-relaxed pl-6">
            {item.a}
          </p>
        </div>
      ))}

      <div className="card p-5 flex flex-wrap items-center justify-between gap-3 bg-earth-100/70 dark:bg-forest-900">
        <p className="text-xs text-forest-900 dark:text-earth-100">
          Need the full step-by-step monthly CSV workflow or want to send feedback?
        </p>
        <div className="flex gap-2">
          <Link to="/handover" className="btn-secondary text-xs py-2">
            Handover Guide
          </Link>
          <Link to="/contact" className="btn-primary text-xs py-2">
            Contact Team <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  </div>
);
