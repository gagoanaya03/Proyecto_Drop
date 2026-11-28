import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { cn } from '../../shared/utils/classNames';

export function Modal({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  footer,
  maxWidth = 'max-w-2xl'
}) {
  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-graphite-950/60 backdrop-blur-sm animate-fade-in">
      <div
        className={cn(
          'w-full bg-surface border border-border/80 rounded-2xl shadow-2xl shadow-graphite-950/20 overflow-hidden flex flex-col max-h-[92vh] animate-scale-in transition-all',
          maxWidth
        )}
      >
        {/* Header */}
        <div className="px-6 py-4.5 border-b border-border/70 flex items-center justify-between bg-surface">
          <div>
            <h3 className="text-base font-semibold text-graphite-950 tracking-tight">
              {title}
            </h3>
            {subtitle && (
              <p className="text-xs text-neutralText-secondary mt-0.5 font-normal">
                {subtitle}
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            className="text-neutralText-muted hover:text-graphite-900 p-1.5 rounded-lg hover:bg-graphite-100 transition-colors active:scale-95"
            title="Cerrar (Esc)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-5 overflow-y-auto flex-1 text-sm text-neutralText-primary">
          {children}
        </div>

        {/* Footer */}
        {footer && (
          <div className="px-6 py-3.5 border-t border-border/70 bg-surface-subtle/80 flex items-center justify-end gap-2.5">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
