import React, { createContext, useCallback, useContext, useState } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (message, type = 'success') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-2), { id, message, type }]);
      setTimeout(() => dismiss(id), 3200);
    },
    [dismiss]
  );

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="ff-toast-container" aria-live="polite">
        {toasts.map((toast) => {
          const Icon =
            toast.type === 'error'
              ? AlertCircle
              : toast.type === 'info'
                ? Info
                : CheckCircle2;
          const color =
            toast.type === 'error'
              ? 'var(--ff-danger)'
              : toast.type === 'info'
                ? 'var(--ff-primary)'
                : 'var(--ff-success)';

          return (
            <div key={toast.id} className={`ff-toast is-${toast.type}`}>
              <Icon size={18} style={{ color, flexShrink: 0, marginTop: '1px' }} />
              <div className="flex-grow-1" style={{ color: 'var(--ff-text)' }}>
                {toast.message}
              </div>
              <button
                type="button"
                className="btn btn-sm p-0 text-muted"
                onClick={() => dismiss(toast.id)}
                aria-label="Dismiss notification"
              >
                <X size={15} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return ctx;
}
