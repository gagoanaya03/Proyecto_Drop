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
        {/* Header con espaciado amplio y elegante */}
        <div className="px-7 pt-6 pb-5 border-b border-border/80 flex items-start justify-between gap-6 bg-surface">
          <div className="space-y-1.5 pr-2 min-w-0">
            <h3 className="text-base font-bold text-graphite-950 tracking-tight leading-snug">
              {title}
            </h3>
            {subtitle && (
              <p className="text-xs text-neutralText-secondary leading-relaxed font-normal">
                {subtitle}
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            className="text-neutralText-muted hover:text-graphite-950 p-2 rounded-xl hover:bg-graphite-100 transition-all active:scale-95 shrink-0 -mr-1 -mt-1"
            title="Cerrar (Esc)"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        {/* Body con padding generoso */}
        <div className="px-7 py-6 overflow-y-auto flex-1 text-sm text-neutralText-primary">
          {children}
        </div>

        {/* Footer con holgura para evitar que los botones queden pegados al borde inferior */}
        {footer && (
          <div className="px-8 pt-5 pb-7 border-t border-border/80 bg-surface-subtle/50 flex items-center justify-end gap-3.5 shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
