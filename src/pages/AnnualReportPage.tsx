import React, { useState } from 'react';
import {
  FileBarChart2,
  Download,
  Plus,
  Trash2,
  Edit3,
  Check,
  X,
  CheckCircle2,
  AlertCircle,
  BookMarked,
} from 'lucide-react';
import { useData } from '../contexts/DataContext';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { PageHeader } from '../components/common/PageHeader';
import {
  TS2596_CONFIRMATION_ITEMS,
  TS2596_RECOMMENDED_FIELDS,
} from '../data/masterBrief';
import { exportSourceRegisterToCsv } from '../utils/exportUtils';
import { SourceRegisterEntry } from '../types';

export const AnnualReportPage: React.FC = () => {
  const {
    sourceRegister,
    addSourceRegisterEntry,
    updateSourceRegisterEntry,
    deleteSourceRegisterEntry,
  } = useData();
  const { isAdmin } = useAuth();
  const { addToast } = useToast();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<Partial<SourceRegisterEntry>>({});
  const [showAdd, setShowAdd] = useState(false);
  const [newEntry, setNewEntry] = useState({
    measure: '',
    period: 'Apr 2025 – Mar 2026',
    sourceReference: '',
    value: 0,
    refreshRoute: 'Manual entry/upload of verified total',
    evidenceConfirms: '',
    evidenceDoesNotConfirm: '',
    owner: 'Media & Outreach Team',
    dateEntered: new Date().toISOString().slice(0, 10),
    duplicateNotes: '',
  });

  const verifiedSix = sourceRegister.filter((e) => e.verifiedFromReport);

  const startEdit = (entry: SourceRegisterEntry) => {
    setEditingId(entry.id);
    setEditDraft({ ...entry });
  };

  const saveEdit = () => {
    if (!editingId) return;
    updateSourceRegisterEntry(editingId, editDraft);
    setEditingId(null);
    addToast('Source register updated', 'Changes saved locally to browser storage.', 'success');
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEntry.measure.trim() || !newEntry.sourceReference.trim()) {
      addToast('Missing fields', 'Please enter a measure name and source reference.', 'warning');
      return;
    }
    addSourceRegisterEntry({
      ...newEntry,
      value: Number(newEntry.value) || 0,
      verifiedFromReport: false,
    });
    setShowAdd(false);
    setNewEntry({
      measure: '',
      period: 'Apr 2025 – Mar 2026',
      sourceReference: '',
      value: 0,
      refreshRoute: 'Manual entry/upload of verified total',
      evidenceConfirms: '',
      evidenceDoesNotConfirm: '',
      owner: 'Media & Outreach Team',
      dateEntered: new Date().toISOString().slice(0, 10),
      duplicateNotes: '',
    });
    addToast('Entry added', 'New measure added to the editable Source Register.', 'success');
  };

  return (
    <div>
      <PageHeader
        title="Annual Report Prototype (TS2596)"
        subtitle="Verified FY2024–25 (Apr 2024 – Mar 2025) outreach measures transcribed from CWS Annual Report 2025 – Rewild India. No automated platform access is assumed."
        badge={
          <span className="badge bg-forest-100 text-forest-800 dark:bg-forest-800 dark:text-forest-200 border border-forest-200 dark:border-forest-700">
            <BookMarked className="w-3 h-3" /> Verified Historical Source
          </span>
        }
        actions={
          <>
            <button
              onClick={() => exportSourceRegisterToCsv(sourceRegister)}
              className="btn-secondary text-xs py-2"
            >
              <Download className="w-3.5 h-3.5" /> Export Register CSV
            </button>
            {isAdmin && (
              <button onClick={() => setShowAdd((s) => !s)} className="btn-primary text-xs py-2">
                <Plus className="w-3.5 h-3.5" /> Add Register Row
              </button>
            )}
          </>
        }
      />

      {/* Six Verified FY2024-25 Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {verifiedSix.map((item) => (
          <div key={item.id} className="card card-hover p-5 flex flex-col justify-between gap-3">
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="badge bg-amberwarm-100 text-amberwarm-800 dark:bg-amberwarm-900/40 dark:text-amberwarm-200 text-[10px]">
                  {item.period}
                </span>
                <FileBarChart2 className="w-4 h-4 text-forest-700 dark:text-amberwarm-400" />
              </div>
              <p className="text-4xl font-extrabold font-display text-forest-900 dark:text-amberwarm-300">
                {item.value}
              </p>
              <h2 className="text-sm font-bold text-forest-950 dark:text-earth-50 mt-1">
                {item.measure}
              </h2>
              <p className="text-[11px] font-medium text-forest-700 dark:text-earth-300 mt-1">
                Source: {item.sourceReference}
              </p>
            </div>
            <div className="space-y-1.5 pt-3 border-t border-earth-100 dark:border-forest-800 text-xs">
              <p className="flex items-start gap-1.5 text-emerald-800 dark:text-emerald-300">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span><strong>Confirms:</strong> {item.evidenceConfirms}</span>
              </p>
              <p className="flex items-start gap-1.5 text-amberwarm-800 dark:text-amberwarm-300">
                <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span><strong>Does not confirm:</strong> {item.evidenceDoesNotConfirm}</span>
              </p>
            </div>
          </div>
        ))}
      </section>

      {/* Add Entry Form */}
      {showAdd && (
        <form onSubmit={handleAdd} className="card p-5 mb-6 space-y-4 border-forest-300 dark:border-forest-700">
          <h3 className="text-sm font-bold font-display">Add Source Register Entry</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <input className="input-field" placeholder="Measure name *" value={newEntry.measure} onChange={(e) => setNewEntry({ ...newEntry, measure: e.target.value })} required />
            <input className="input-field" placeholder="Period (e.g. Apr 2025 – Mar 2026)" value={newEntry.period} onChange={(e) => setNewEntry({ ...newEntry, period: e.target.value })} />
            <input className="input-field" type="number" placeholder="Value / Count" value={newEntry.value} onChange={(e) => setNewEntry({ ...newEntry, value: Number(e.target.value) })} />
            <input className="input-field" placeholder="Source reference / page / URL *" value={newEntry.sourceReference} onChange={(e) => setNewEntry({ ...newEntry, sourceReference: e.target.value })} required />
            <input className="input-field" placeholder="Owner / maintainer" value={newEntry.owner} onChange={(e) => setNewEntry({ ...newEntry, owner: e.target.value })} />
            <input className="input-field" type="date" value={newEntry.dateEntered} onChange={(e) => setNewEntry({ ...newEntry, dateEntered: e.target.value })} />
          </div>
          <input className="input-field" placeholder="Duplicate handling & counting notes" value={newEntry.duplicateNotes} onChange={(e) => setNewEntry({ ...newEntry, duplicateNotes: e.target.value })} />
          <div className="flex gap-2 justify-end">
            <button type="button" onClick={() => setShowAdd(false)} className="btn-secondary text-xs py-2">Cancel</button>
            <button type="submit" className="btn-primary text-xs py-2">Save Entry</button>
          </div>
        </form>
      )}

      {/* Editable Source Register Table */}
      <section className="card p-5 mb-8">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-base font-bold font-display text-forest-950 dark:text-earth-50">
              Editable Source Register
            </h2>
            <p className="text-xs text-forest-700 dark:text-earth-400">
              Persists locally in your browser. {isAdmin ? 'Admin role enabled — click Edit on any row.' : 'Switch to Admin role in Login to edit rows.'}
            </p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-earth-200 dark:border-forest-800 uppercase tracking-wider text-forest-700 dark:text-earth-300">
                <th className="py-2.5 px-2">Measure</th>
                <th className="py-2.5 px-2">Period</th>
                <th className="py-2.5 px-2">Source Reference</th>
                <th className="py-2.5 px-2 text-right">Value</th>
                <th className="py-2.5 px-2">Owner</th>
                <th className="py-2.5 px-2">Date Entered</th>
                <th className="py-2.5 px-2">Counting / Duplicate Notes</th>
                {isAdmin && <th className="py-2.5 px-2 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-earth-100 dark:divide-forest-800/60">
              {sourceRegister.map((row) => {
                const isEditing = editingId === row.id;
                return (
                  <tr key={row.id} className="align-top hover:bg-earth-50 dark:hover:bg-forest-800/40">
                    <td className="py-2.5 px-2 font-semibold min-w-[160px]">
                      {isEditing ? (
                        <input className="input-field py-1 px-2 text-xs" value={editDraft.measure ?? ''} onChange={(e) => setEditDraft({ ...editDraft, measure: e.target.value })} />
                      ) : (
                        <>
                          {row.measure}
                          {row.verifiedFromReport && (
                            <span className="block text-[10px] font-medium text-emerald-700 dark:text-emerald-400">
                              ✓ Verified TS2596
                            </span>
                          )}
                        </>
                      )}
                    </td>
                    <td className="py-2.5 px-2 min-w-[120px]">
                      {isEditing ? (
                        <input className="input-field py-1 px-2 text-xs" value={editDraft.period ?? ''} onChange={(e) => setEditDraft({ ...editDraft, period: e.target.value })} />
                      ) : (
                        row.period
                      )}
                    </td>
                    <td className="py-2.5 px-2 min-w-[180px]">
                      {isEditing ? (
                        <input className="input-field py-1 px-2 text-xs" value={editDraft.sourceReference ?? ''} onChange={(e) => setEditDraft({ ...editDraft, sourceReference: e.target.value })} />
                      ) : (
                        row.sourceReference
                      )}
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono font-bold">
                      {isEditing ? (
                        <input type="number" className="input-field py-1 px-2 text-xs w-20 text-right" value={editDraft.value ?? 0} onChange={(e) => setEditDraft({ ...editDraft, value: Number(e.target.value) })} />
                      ) : (
                        row.value
                      )}
                    </td>
                    <td className="py-2.5 px-2 min-w-[130px]">
                      {isEditing ? (
                        <input className="input-field py-1 px-2 text-xs" value={editDraft.owner ?? ''} onChange={(e) => setEditDraft({ ...editDraft, owner: e.target.value })} />
                      ) : (
                        row.owner
                      )}
                    </td>
                    <td className="py-2.5 px-2 whitespace-nowrap">
                      {isEditing ? (
                        <input type="date" className="input-field py-1 px-2 text-xs" value={editDraft.dateEntered ?? ''} onChange={(e) => setEditDraft({ ...editDraft, dateEntered: e.target.value })} />
                      ) : (
                        row.dateEntered
                      )}
                    </td>
                    <td className="py-2.5 px-2 min-w-[200px]">
                      {isEditing ? (
                        <textarea rows={2} className="input-field py-1 px-2 text-xs" value={editDraft.duplicateNotes ?? ''} onChange={(e) => setEditDraft({ ...editDraft, duplicateNotes: e.target.value })} />
                      ) : (
                        row.duplicateNotes
                      )}
                    </td>
                    {isAdmin && (
                      <td className="py-2.5 px-2 text-right whitespace-nowrap">
                        {isEditing ? (
                          <div className="inline-flex gap-1">
                            <button onClick={saveEdit} className="p-1.5 rounded-lg bg-forest-700 text-white" aria-label="Save row">
                              <Check className="w-3.5 h-3.5" />
                            </button>
                            <button onClick={() => setEditingId(null)} className="p-1.5 rounded-lg bg-earth-200 text-forest-900" aria-label="Cancel edit">
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex gap-1">
                            <button onClick={() => startEdit(row)} className="p-1.5 rounded-lg hover:bg-earth-200 dark:hover:bg-forest-700" aria-label="Edit row">
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            {!row.verifiedFromReport && (
                              <button
                                onClick={() => {
                                  deleteSourceRegisterEntry(row.id);
                                  addToast('Row removed', 'Custom source register row deleted.', 'info');
                                }}
                                className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30"
                                aria-label="Delete row"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        )}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Refresh-route note & confirmation items */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-5">
          <h3 className="text-sm font-bold font-display text-forest-950 dark:text-earth-50 mb-2">
            Recommended Fields for Future Source Register
          </h3>
          <ul className="space-y-1.5 text-xs text-forest-800 dark:text-earth-200 list-disc pl-5">
            {TS2596_RECOMMENDED_FIELDS.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
          <p className="text-[11px] text-earth-600 dark:text-earth-400 mt-4 pt-3 border-t border-earth-100 dark:border-forest-800">
            Source note: CWS Annual Report 2025 – Rewild India, printed pages 2–3, 64, 66 and 68.
          </p>
        </div>

        <div className="card p-5">
          <h3 className="text-sm font-bold font-display text-forest-950 dark:text-earth-50 mb-2">
            Items Requiring Confirmation Before Future Automation
          </h3>
          <ul className="space-y-2 text-xs text-forest-800 dark:text-earth-200">
            {TS2596_CONFIRMATION_ITEMS.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <AlertCircle className="w-3.5 h-3.5 text-amberwarm-600 dark:text-amberwarm-400 shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};
