import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { cn } from '../../shared/utils/classNames.js';

const ToastContext = createContext(null);

// Límite profesional para evitar saturación de pantalla y lag en el DOM
const MAX_TOASTS = 3;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const lastToastRef = useRef({ title: '', message: '', time: 0 });

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const addToast = useCallback(({ title, message, type = 'info', duration = 3500 }) => {
    const now = Date.now();
    
    // Evitar duplicados idénticos en ráfaga (menos de 1.2 segundos)
    if (
      lastToastRef.current.title === title &&
      lastToastRef.current.message === message &&
      now - lastToastRef.current.time < 1200
    ) {
      return;
    }
    lastToastRef.current = { title, message, time: now };

    const id = now.toString() + Math.random().toString(36).substring(2, 5);
    const newToast = { id, title, message, type };

    setToasts(prev => {
      // Mantener únicamente los últimos (MAX_TOASTS - 1) para que nunca hayan más de MAX_TOASTS
      const trimmed = prev.length >= MAX_TOASTS ? prev.slice(prev.length - (MAX_TOASTS - 1)) : prev;
      return [...trimmed, newToast];
    });

    if (duration > 0) {
      setTimeout(() => {
        removeToast(id);
      }, duration);
    }
  }, [removeToast]);

  return (
    <ToastContext.Provider value={{ addToast, removeToast }}>
      {children}
      {/* Toast Container */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
        {toasts.map(toast => {
          const isSuccess = toast.type === 'success';
          const isError = toast.type === 'error';

          return (
            <div
              key={toast.id}
              className={cn(
                'pointer-events-auto flex items-start gap-3 p-3 rounded-xl border shadow-xl bg-surface/95 backdrop-blur-sm animate-slide-up transition-all duration-200',
                isSuccess && 'border-emerald-200/90 shadow-emerald-950/10 bg-emerald-50/25',
                isError && 'border-red-200/90 shadow-red-950/10 bg-red-50/25',
                !isSuccess && !isError && 'border-border/90 shadow-graphite-950/10'
              )}
            >
              <div className="shrink-0 mt-0.5">
                {isSuccess && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                {isError && <AlertCircle className="w-4 h-4 text-red-600" />}
                {!isSuccess && !isError && <Info className="w-4 h-4 text-graphite-700" />}
              </div>

              <div className="flex-1 min-w-0">
                {toast.title && (
                  <h4 className="text-xs font-semibold text-graphite-900 leading-tight">
                    {toast.title}
                  </h4>
                )}
                {toast.message && (
                  <p className="text-[11px] text-neutralText-secondary mt-0.5 leading-relaxed">
                    {toast.message}
                  </p>
                )}
              </div>

              <button
                onClick={() => removeToast(toast.id)}
                className="shrink-0 p-1 rounded-md text-neutralText-muted hover:text-neutralText-primary hover:bg-surface-subtle transition-colors"
                title="Cerrar notificación"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}
