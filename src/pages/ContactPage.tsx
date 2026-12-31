import React, { useEffect, useState } from 'react';
import { Send, Mail, CheckCircle2 } from 'lucide-react';
import { PageHeader } from '../components/common/PageHeader';
import { useToast } from '../contexts/ToastContext';
import { FeedbackEntry } from '../types';
import { PROJECT_META } from '../data/masterBrief';

export const ContactPage: React.FC = () => {
  const { addToast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [category, setCategory] = useState('Dashboard Feedback');
  const [message, setMessage] = useState('');
  const [entries, setEntries] = useState<FeedbackEntry[]>(() => {
    try {
      const saved = localStorage.getItem('cws_feedback');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('cws_feedback', JSON.stringify(entries));
  }, [entries]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    const entry: FeedbackEntry = {
      id: `fb-${Date.now()}`,
      name: name.trim() || 'Anonymous CWS Member',
      email: email.trim(),
      category,
      message: message.trim(),
      createdAt: new Date().toISOString(),
    };
    setEntries((prev) => [entry, ...prev]);
    setName('');
    setEmail('');
    setMessage('');
    addToast('Feedback saved locally', 'No external server used — stored in this browser log.', 'success');
  };

  const mailtoHref = `mailto:?subject=${encodeURIComponent(
    `[CWS Insights] ${category}`
  )}&body=${encodeURIComponent(`From: ${name}\n\n${message}`)}`;

  return (
    <div>
      <PageHeader
        title="Contact & Feedback"
        subtitle={`Reach the ${PROJECT_META.contactLabel} (${PROJECT_META.program}) or log improvement notes locally without sending data to any external server.`}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form onSubmit={handleSubmit} className="lg:col-span-2 card p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold block mb-1">Your Name</label>
              <input className="input-field" value={name} onChange={(e) => setName(e.target.value)} placeholder="Optional" />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">Contact Email (kept local)</label>
              <input className="input-field" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Optional" />
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold block mb-1">Topic</label>
            <select className="input-field" value={category} onChange={(e) => setCategory(e.target.value)}>
              <option>Dashboard Feedback</option>
              <option>CSV Header Change / Drift</option>
              <option>New Metric Definition Request</option>
              <option>Handover Support</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold block mb-1">Message *</label>
            <textarea
              required
              rows={4}
              className="input-field"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Describe the feedback, missing metric, or renamed CSV column..."
            />
          </div>
          <div className="flex flex-wrap gap-3">
            <button type="submit" className="btn-primary text-xs py-2.5">
              <Send className="w-3.5 h-3.5" /> Save Feedback Locally
            </button>
            <a href={mailtoHref} className="btn-secondary text-xs py-2.5">
              <Mail className="w-3.5 h-3.5" /> Draft in Email Client
            </a>
          </div>
        </form>

        <div className="card p-6">
          <h2 className="text-sm font-bold font-display mb-3">Local Feedback Log ({entries.length})</h2>
          {entries.length === 0 ? (
            <p className="text-xs text-earth-600 dark:text-earth-400">
              No feedback notes logged yet in this browser.
            </p>
          ) : (
            <div className="space-y-3 max-h-80 overflow-y-auto">
              {entries.map((fb) => (
                <div key={fb.id} className="p-3 rounded-xl bg-earth-50 dark:bg-forest-950 text-xs">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" /> {fb.category}
                    </span>
                    <span className="text-[10px] text-earth-500">{fb.createdAt.slice(0, 10)}</span>
                  </div>
                  <p className="text-forest-800 dark:text-earth-200">{fb.message}</p>
                  <p className="text-[10px] text-earth-500 mt-1">— {fb.name}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
