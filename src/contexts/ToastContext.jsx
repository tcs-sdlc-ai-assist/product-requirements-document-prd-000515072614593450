import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  useMemo,
} from 'react';
import PropTypes from 'prop-types';
import { Toast } from '../components/common/Toast';

const ToastContext = createContext(undefined);

/**
 * ToastProvider — infrastructure context for global toast notifications.
 *
 * Manages a queue of toasts with auto-dismiss. Renders a fixed container
 * in the bottom-right corner with an aria-live region for screen readers.
 */
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  /**
   * Add a toast notification.
   * @param {string}  message  — display text
   * @param {'success'|'error'|'info'|'warning'} variant — visual variant
   * @param {number}  duration — auto-dismiss delay in ms (default 5 000)
   */
  const addToast = useCallback((message, variant = 'info', duration = 5000) => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, variant, message, duration }]);
  }, []);

  /** Remove a toast by id. */
  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  /* Auto-dismiss each toast after its duration */
  useEffect(() => {
    if (toasts.length === 0) return undefined;

    const timers = toasts.map((t) =>
      setTimeout(() => {
        removeToast(t.id);
      }, t.duration),
    );

    return () => {
      timers.forEach((timer) => clearTimeout(timer));
    };
  }, [toasts, removeToast]);

  const value = useMemo(
    () => ({ addToast, removeToast, toasts }),
    [addToast, removeToast, toasts],
  );

  return (
    <ToastContext.Provider value={value}>
      {children}

      {/* Toast container — fixed bottom-right, z-50 */}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="pointer-events-none fixed bottom-4 right-4 z-50 flex flex-col gap-2"
      >
        {toasts.map((t) => (
          <div key={t.id} className="pointer-events-auto">
            <Toast
              id={t.id}
              variant={t.variant}
              message={t.message}
              onDismiss={removeToast}
            />
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

ToastProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

/**
 * useToast — returns { addToast, removeToast, toasts }.
 * Must be used inside a <ToastProvider>.
 */
export function useToast() {
  const ctx = useContext(ToastContext);
  if (ctx === undefined) {
    throw new Error('useToast must be used within a <ToastProvider>');
  }
  return ctx;
}
