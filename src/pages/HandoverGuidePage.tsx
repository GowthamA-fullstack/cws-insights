import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckSquare,
  Square,
  Image as ImageIcon,
  HelpCircle,
  UploadCloud,
  RotateCcw,
} from 'lucide-react';
import { PageHeader } from '../components/common/PageHeader';

const MONTHLY_STEPS = [
  {
    step: 1,
    title: 'Download Standard Exports (5 min)',
    detail:
      'Log into Instagram Insights, LinkedIn Analytics, Flodesk (on the 2nd of the month), and Razorpay Dashboard. Export each platform as a standard .csv file.',
    screenshotLabel: 'Screenshot Placeholder: Razorpay & Flodesk "Export CSV" menu buttons',
  },
  {
    step: 2,
    title: 'Open Data Upload Center & Pick Platform (1 min)',
    detail:
      'No terminal or code required. Click "Data Upload Center" in the left menu, pick the platform tile, and drag your CSV file straight into the dashed box.',
    screenshotLabel: 'Screenshot Placeholder: Drag-and-drop zone inside CWS Insights',
  },
  {
    step: 3,
    title: 'Verify the PII-Scrub Report (30 sec)',
    detail:
      'For Razorpay and Flodesk, look for the amber/green banner reading "PII removed: N columns". Confirm donor names, emails, phones, and addresses were dropped before importing.',
    screenshotLabel: 'Screenshot Placeholder: "PII removed: 4 columns" confirmation banner',
  },
  {
    step: 4,
    title: 'Resolve Any Renamed Columns (1 min)',
    detail:
      "If a platform changed a header (e.g., 'Gross Amount' → 'Amount (INR)'), click the suggested 1-click mapping button. You never need to edit spreadsheet formulas.",
    screenshotLabel: 'Screenshot Placeholder: 1-click column mapper dropdown',
  },
  {
    step: 5,
    title: 'Import & Check Dashboard Badges (2 min)',
    detail:
      'Click "Import Safe Rows". Open Dashboard Overview and confirm the amber badge now shows today\'s date. Print the Monthly Report view for trustee meetings.',
    screenshotLabel: 'Screenshot Placeholder: Updated "Manual data updated on DD/MM/YYYY" badge',
  },
];

const CHECKLIST_ITEMS = [
  'Instagram monthly CSV exported and uploaded (1st Monday)',
  'LinkedIn monthly CSV exported and uploaded (1st Monday)',
  'Flodesk newsletter CSV exported and PII-scrubbed (2nd of month)',
  'Razorpay donation summary CSV exported, PII-scrubbed, and imported',
  'Active Campaigns sheet updated with current spend and targets',
  'Dashboard Alerts checked for donation drops or stale warnings',
  'Monthly Report printed / saved as PDF for leadership review',
  'JSON backup downloaded from Settings (monthly safety snapshot)',
];

const FAQ_ITEMS = [
  {
    q: 'What if Razorpay or Flodesk renames a column next month?',
    a: "CWS Insights automatically flags the mismatch in plain English (for example: \"Column 'gross_amount' appears renamed to 'Amount (INR)'. Map it?\") and gives you a one-click mapping button.",
  },
  {
    q: 'What if I accidentally upload a raw file containing donor phone numbers?',
    a: 'Nothing personal is saved or shown. The client-side PII scrubber runs in memory before preview or storage and permanently drops name, email, phone, address, PAN, and UPI columns.',
  },
  {
    q: 'Do I need to pay for servers or renew developer tokens?',
    a: 'No. GA4, Search Console, and YouTube connect via free native connectors in Looker Studio; manual social/email/donation data runs via CSV upload with ₹0 recurring software fees.',
  },
  {
    q: 'What if the browser cache gets cleared?',
    a: 'Download a monthly JSON backup from Settings → Backup & Restore. Restoring that file brings back every uploaded record, source register edit, and alert threshold in seconds.',
  },
  {
    q: 'A manual source badge turned red and says "Stale (38d)". What do I do?',
    a: 'It simply reminds you that the last manual CSV upload is older than your threshold (default 35 days). Upload the newest CSV for that platform to reset it to healthy.',
  },
];

export const HandoverGuidePage: React.FC = () => {
  const [checked, setChecked] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('cws_handover_checklist');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('cws_handover_checklist', JSON.stringify(checked));
  }, [checked]);

  const toggle = (item: string) =>
    setChecked((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    );

  const progress = Math.round((checked.length / CHECKLIST_ITEMS.length) * 100);

  return (
    <div>
      <PageHeader
        title="Handover Guide (Non-Programmer Edition)"
        subtitle="A plain-language ~10-minute monthly routine designed so CWS staff can run this dashboard independently 12+ months after student handover."
        actions={
          <Link to="/upload" className="btn-primary text-xs py-2">
            <UploadCloud className="w-3.5 h-3.5" /> Open Upload Center
          </Link>
        }
      />

      {/* Step-by-step Routine */}
      <section className="space-y-4 mb-10">
        {MONTHLY_STEPS.map((s) => (
          <div key={s.step} className="card p-5 grid grid-cols-1 lg:grid-cols-3 gap-5 items-center">
            <div className="lg:col-span-2">
              <span className="badge bg-forest-100 text-forest-800 dark:bg-forest-800 dark:text-forest-200 mb-2">
                Step {s.step} of {MONTHLY_STEPS.length}
              </span>
              <h2 className="text-base font-bold font-display text-forest-950 dark:text-earth-50">
                {s.title}
              </h2>
              <p className="text-sm text-forest-700 dark:text-earth-300 mt-1.5 leading-relaxed">
                {s.detail}
              </p>
            </div>
            <div className="rounded-xl border-2 border-dashed border-earth-300 dark:border-forest-700 bg-earth-50 dark:bg-forest-950 p-4 flex flex-col items-center justify-center text-center min-h-[100px]">
              <ImageIcon className="w-5 h-5 text-earth-500 mb-1.5" />
              <p className="text-[11px] text-earth-600 dark:text-earth-400">{s.screenshotLabel}</p>
            </div>
          </div>
        ))}
      </section>

      {/* Interactive Monthly Checklist */}
      <section className="card p-6 mb-10">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <h2 className="text-base font-bold font-display text-forest-950 dark:text-earth-50">
              Interactive Monthly Routine Checklist
            </h2>
            <p className="text-xs text-forest-700 dark:text-earth-400">
              {checked.length} of {CHECKLIST_ITEMS.length} completed ({progress}%) — saved locally in your browser.
            </p>
          </div>
          <button
            onClick={() => setChecked([])}
            className="btn-secondary text-xs py-1.5 px-3"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset Month
          </button>
        </div>
        <div className="h-2 rounded-full bg-earth-100 dark:bg-forest-800 overflow-hidden mb-4">
          <div
            className="h-full rounded-full bg-forest-700 dark:bg-amberwarm-500 transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {CHECKLIST_ITEMS.map((item) => {
            const done = checked.includes(item);
            return (
              <button
                key={item}
                onClick={() => toggle(item)}
                className={`flex items-start gap-2.5 p-3 rounded-xl border text-left text-xs transition-colors ${
                  done
                    ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 line-through'
                    : 'bg-earth-50 dark:bg-forest-950/60 border-earth-200 dark:border-forest-800 hover:border-forest-400'
                }`}
              >
                {done ? (
                  <CheckSquare className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <Square className="w-4 h-4 text-earth-500 shrink-0 mt-0.5" />
                )}
                <span>{item}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Troubleshooting FAQ */}
      <section className="card p-6">
        <h2 className="text-base font-bold font-display text-forest-950 dark:text-earth-50 mb-4 flex items-center gap-2">
          <HelpCircle className="w-4 h-4 text-forest-700 dark:text-amberwarm-400" />
          Troubleshooting FAQ
        </h2>
        <div className="space-y-4">
          {FAQ_ITEMS.map((f) => (
            <div key={f.q} className="pb-4 border-b border-earth-100 dark:border-forest-800 last:border-0 last:pb-0">
              <h3 className="text-sm font-bold text-forest-950 dark:text-earth-50">{f.q}</h3>
              <p className="text-xs text-forest-700 dark:text-earth-300 mt-1 leading-relaxed">{f.a}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
