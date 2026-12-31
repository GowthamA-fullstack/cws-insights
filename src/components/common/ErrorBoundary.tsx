import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error?.message || 'Unexpected rendering error' };
  }

  componentDidCatch(error: Error) {
    console.error('CWS Insights ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-earth-50 dark:bg-forest-950">
          <div className="card max-w-md w-full p-6 text-center">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-amberwarm-100 dark:bg-amberwarm-900/40 flex items-center justify-center mb-4">
              <AlertTriangle className="w-6 h-6 text-amberwarm-600 dark:text-amberwarm-400" />
            </div>
            <h1 className="text-lg font-bold text-forest-950 dark:text-earth-50">
              Something went wrong displaying this view
            </h1>
            <p className="text-sm text-forest-700 dark:text-earth-300 mt-2">
              Your uploaded data is still safe in browser storage. Try reloading this page.
            </p>
            <p className="text-xs font-mono bg-earth-100 dark:bg-forest-950 p-2 rounded-lg mt-3 text-forest-800 dark:text-earth-200 break-all">
              {this.state.message}
            </p>
            <button
              onClick={() => window.location.reload()}
              className="btn-primary mt-5 w-full"
            >
              <RotateCcw className="w-4 h-4" />
              Reload CWS Insights
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
