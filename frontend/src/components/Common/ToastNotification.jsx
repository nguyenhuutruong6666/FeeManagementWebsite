import React, { createContext, useContext, useState, useCallback, useEffect, useMemo } from 'react';
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

const TOAST_STYLES = {
  success: {
    Icon: CheckCircle2,
    classes: 'border-emerald-200 bg-white text-emerald-900',
    iconClass: 'text-emerald-600',
  },
  error: {
    Icon: AlertCircle,
    classes: 'border-red-200 bg-white text-red-900',
    iconClass: 'text-red-600',
  },
  warning: {
    Icon: AlertTriangle,
    classes: 'border-amber-200 bg-white text-amber-900',
    iconClass: 'text-amber-600',
  },
  info: {
    Icon: Info,
    classes: 'border-sky-200 bg-white text-sky-900',
    iconClass: 'text-sky-600',
  },
};

const ToastItem = ({ message, type = 'success', onClose, duration = 3500 }) => {
  useEffect(() => {
    if (duration > 0) {
      const timer = setTimeout(onClose, duration);
      return () => clearTimeout(timer);
    }
  }, [duration, onClose]);

  const config = TOAST_STYLES[type] || TOAST_STYLES.info;
  const Icon = config.Icon;

  return (
    <div
      className={`pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl border p-4 shadow-lg transition-all ${config.classes}`}
      role="status"
    >
      <Icon className={`h-5 w-5 shrink-0 mt-0.5 ${config.iconClass}`} />
      <p className="flex-1 text-sm font-medium leading-snug">{message}</p>
      <button
        onClick={onClose}
        className="rounded-md p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
        aria-label="Đóng thông báo"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback((message, type = 'success', duration = 3500) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type, duration }]);
    return id;
  }, []);

  const toast = useMemo(
    () => ({
      success: (message, duration) => addToast(message, 'success', duration),
      error: (message, duration) => addToast(message, 'error', duration),
      info: (message, duration) => addToast(message, 'info', duration),
      warning: (message, duration) => addToast(message, 'warning', duration),
    }),
    [addToast]
  );

  return (
    <ToastContext.Provider value={{ toasts, toast, removeToast }}>
      {children}
      <div className="pointer-events-none fixed inset-x-3 sm:inset-x-auto sm:right-4 top-4 z-[100] flex flex-col gap-2.5 sm:w-full sm:max-w-sm">
        {toasts.map((item) => (
          <ToastItem
            key={item.id}
            message={item.message}
            type={item.type}
            duration={item.duration}
            onClose={() => removeToast(item.id)}
          />
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};

export default ToastItem;
