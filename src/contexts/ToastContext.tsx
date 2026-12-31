import React, { createContext, useCallback, useContext, useState } from 'react';
import { CheckCircle2, AlertTriangle, Info, XCircle, X } from 'lucide-react';

export type ToastType = 'success' | 'warning' | 'info' | 'error';

interface Toast {
  id: string;
  title: string;
  message?: string;
  type: ToastType;
}

interface ToastContextValue {
  addToast: (title: string, message?: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (title: string, message?: string, type: ToastType = 'info') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, message, type }]);
      window.setTimeout(() => removeToast(id), 4500);
    },
    [removeToast]
  );

  const iconFor = (type: ToastType) => {
    switch (type) {
      case 'success':
        return <CheckCircle2 className="w-5 h-5 text-forest-600 dark:text-forest-400 shrink-0" />;
      case 'warning':
        return <AlertTriangle className="w-5 h-5 text-amberwarm-600 dark:text-amberwarm-400 shrink-0" />;
      case 'error':
        return <XCircle className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0" />;
      default:
        return <Info className="w-5 h-5 text-sky-600 dark:text-sky-400 shrink-0" />;
    }
  };

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
      <div
        className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 w-full max-w-sm pointer-events-none no-print px-4 sm:px-0"
        aria-live="polite"
        aria-atomic="true"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className="pointer-events-auto card p-3.5 shadow-soft-lg flex items-start gap-3 border-l-4 border-l-forest-600 dark:border-l-amberwarm-500 animate-fade-in"
          >
            {iconFor(t.type)}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-forest-950 dark:text-earth-50">{t.title}</p>
              {t.message && (
                <p className="text-xs text-forest-700 dark:text-earth-300 mt-0.5">{t.message}</p>
              )}
            </div>
            <button
              onClick={() => removeToast(t.id)}
              className="text-earth-500 hover:text-forest-900 dark:hover:text-white p-0.5 rounded"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
