import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, ArrowLeft } from 'lucide-react';

export const NotFoundPage: React.FC = () => (
  <div className="min-h-[65vh] flex items-center justify-center p-6">
    <div className="card max-w-md w-full p-8 text-center">
      <Compass className="w-12 h-12 text-amberwarm-500 mx-auto mb-3" />
      <p className="text-4xl font-extrabold font-display text-forest-900 dark:text-amberwarm-300">404</p>
      <h1 className="text-lg font-bold mt-2">Trail not found</h1>
      <p className="text-xs text-forest-700 dark:text-earth-300 mt-1.5">
        That CWS Insights route does not exist or may have moved.
      </p>
      <div className="flex justify-center gap-3 mt-6">
        <Link to="/" className="btn-secondary text-xs py-2">
          <ArrowLeft className="w-3.5 h-3.5" /> Home
        </Link>
        <Link to="/dashboard" className="btn-primary text-xs py-2">
          Open Dashboard
        </Link>
      </div>
    </div>
  </div>
);
