import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const timerRef = useRef(null);
  const actionRef = useRef(null);

  const dismiss = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setToast(null);
    actionRef.current = null;
  }, []);

  const showToast = useCallback(({ message, actionLabel, onAction, duration = 5000, onTimeout }) => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    actionRef.current = onAction ?? null;
    setToast({ message, actionLabel });
    if (duration > 0) {
      timerRef.current = setTimeout(() => {
        setToast(null);
        timerRef.current = null;
        const cb = onTimeout;
        actionRef.current = null;
        cb?.();
      }, duration);
    }
  }, []);

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current);
  }, []);

  const value = useMemo(
    () => ({
      toast,
      showToast,
      dismiss,
      runAction: () => {
        const action = actionRef.current;
        dismiss();
        action?.();
      },
    }),
    [toast, showToast, dismiss],
  );

  return <ToastContext.Provider value={value}>{children}</ToastContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast harus dipakai di dalam ToastProvider');
  return ctx;
}

export function ToastViewport() {
  const { toast, runAction } = useToast();
  if (!toast) return null;

  return (
    <div className="toast-viewport" aria-live="polite" aria-atomic="true">
      <div className="toast" role="status">
        <span className="toast-message">{toast.message}</span>
        {toast.actionLabel ? (
          <button type="button" className="toast-action" onClick={runAction}>
            {toast.actionLabel}
          </button>
        ) : null}
      </div>
    </div>
  );
}


