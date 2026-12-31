import React, { useState } from 'react';
import { X, ArrowRight, ShieldCheck, UploadCloud, BarChart3, BookOpen } from 'lucide-react';
import { useData } from '../../contexts/DataContext';

const TOUR_STEPS = [
  {
    icon: BarChart3,
    title: 'Welcome to CWS Insights',
    body: 'This dashboard unifies 8 disconnected communication channels for the Centre for Wildlife Studies. Right now you are viewing clearly labelled Demo data — switch to Uploaded data anytime.',
  },
  {
    icon: ShieldCheck,
    title: 'Source Transparency & PII Safety',
    body: 'Every KPI tile shows a green "Live API Feed" or amber "Manual data updated on DD/MM/YYYY" badge, plus an info icon with the written definition. Donor names, emails, and phones are scrubbed before saving.',
  },
  {
    icon: UploadCloud,
    title: 'Monthly Routine = Drag a CSV',
    body: 'No terminal or code needed. Visit Data Upload Center to drag in monthly exports, download templates, resolve renamed columns in 1 click, and see the PII-scrub report.',
  },
  {
    icon: BookOpen,
    title: 'Handover-Ready Forever',
    body: 'Explore the Annual Report Prototype (TS2596), Metric Glossary, Research Evidence, and step-by-step Handover Guide built so non-programmers can run it 12+ months from now.',
  },
];

export const OnboardingTour: React.FC<{ forceOpen?: boolean; onClose?: () => void }> = ({
  forceOpen = false,
  onClose,
}) => {
  const { settings, updateSettings } = useData();
  const [step, setStep] = useState(0);

  const open = forceOpen || (!settings.onboardingCompleted && window.location.pathname === '/dashboard');
  if (!open) return null;

  const current = TOUR_STEPS[step];
  const Icon = current.icon;

  const finish = () => {
    updateSettings({ onboardingCompleted: true });
    setStep(0);
    onClose?.();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-forest-950/60 backdrop-blur-sm p-4 no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-title"
    >
      <div className="card max-w-md w-full p-6 shadow-soft-lg relative">
        <button
          onClick={finish}
          aria-label="Close onboarding tour"
          className="absolute top-4 right-4 text-earth-500 hover:text-forest-950 dark:hover:text-white p-1 rounded-lg"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="w-12 h-12 rounded-2xl bg-forest-100 dark:bg-forest-800 flex items-center justify-center mb-4">
          <Icon className="w-6 h-6 text-forest-800 dark:text-amberwarm-400" />
        </div>

        <p className="text-xs font-semibold uppercase tracking-wider text-amberwarm-600 dark:text-amberwarm-400">
          Quick Tour · Step {step + 1} of {TOUR_STEPS.length}
        </p>
        <h2
          id="onboarding-title"
          className="text-xl font-bold font-display text-forest-950 dark:text-earth-50 mt-1"
        >
          {current.title}
        </h2>
        <p className="text-sm text-forest-700 dark:text-earth-200 mt-2 leading-relaxed">
          {current.body}
        </p>

        <div className="flex items-center gap-1.5 mt-5">
          {TOUR_STEPS.map((_, idx) => (
            <div
              key={idx}
              className={`h-1.5 rounded-full transition-all ${
                idx === step ? 'w-6 bg-forest-700 dark:bg-amberwarm-500' : 'w-2 bg-earth-200 dark:bg-forest-700'
              }`}
            />
          ))}
        </div>

        <div className="flex items-center justify-between mt-6">
          <button onClick={finish} className="text-xs font-medium text-earth-600 hover:text-forest-900 dark:text-earth-300">
            Skip tour
          </button>
          {step < TOUR_STEPS.length - 1 ? (
            <button onClick={() => setStep((s) => s + 1)} className="btn-primary text-xs py-2">
              Next <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button onClick={finish} className="btn-amber text-xs py-2">
              Start Exploring
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
