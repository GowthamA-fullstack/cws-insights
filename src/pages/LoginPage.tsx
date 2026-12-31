import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Leaf, ShieldCheck, Eye, ArrowRight } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { UserRole } from '../types';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [name, setName] = useState('');

  const selectRole = (role: UserRole) => {
    login(role, name);
    addToast(
      `Signed in as ${role === 'admin' ? 'Admin' : 'Viewer'} (Demo)`,
      role === 'admin'
        ? 'You can upload CSVs, edit the Source Register, and update settings.'
        : 'Read-only view for exploring dashboards and exporting reports.',
      'success'
    );
    navigate('/dashboard');
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center p-4">
      <div className="card max-w-lg w-full p-8 shadow-soft-lg">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-11 h-11 rounded-2xl bg-forest-800 flex items-center justify-center">
            <Leaf className="w-6 h-6 text-amberwarm-400" />
          </div>
          <div>
            <h1 className="text-xl font-bold font-display text-forest-950 dark:text-earth-50">
              CWS Insights — Demo Role Switch
            </h1>
            <p className="text-xs text-forest-700 dark:text-earth-300">
              Client-side demo access · No real passwords or credentials stored
            </p>
          </div>
        </div>

        <label className="text-xs font-semibold block mb-1.5">Display Name (optional)</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Media Coordinator"
          className="input-field mb-5"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button
            onClick={() => selectRole('admin')}
            className="card card-hover p-5 text-left border-2 border-forest-600/40 hover:border-forest-700 transition-all"
          >
            <ShieldCheck className="w-6 h-6 text-forest-700 dark:text-amberwarm-400 mb-2" />
            <h2 className="text-sm font-bold text-forest-950 dark:text-earth-50">Admin Role</h2>
            <p className="text-xs text-forest-700 dark:text-earth-300 mt-1">
              Upload CSVs, scrub PII, edit Source Register & manage alert thresholds.
            </p>
            <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-forest-800 dark:text-amberwarm-400">
              Enter as Admin <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </button>

          <button
            onClick={() => selectRole('viewer')}
            className="card card-hover p-5 text-left border-2 border-earth-200 dark:border-forest-700 hover:border-amberwarm-500 transition-all"
          >
            <Eye className="w-6 h-6 text-amberwarm-600 dark:text-amberwarm-400 mb-2" />
            <h2 className="text-sm font-bold text-forest-950 dark:text-earth-50">Viewer Role</h2>
            <p className="text-xs text-forest-700 dark:text-earth-300 mt-1">
              Read-only access for trustees & partners to review KPIs and print PDF reports.
            </p>
            <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-amberwarm-700 dark:text-amberwarm-400">
              Enter as Viewer <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
