import React from 'react';
import { cn } from '../../shared/utils/classNames.js';

export function EmptyState({
  icon: Icon,
  badgeText,
  title,
  description,
  actions,
  className = ''
}) {
  return (
    <div className={cn('flex-1 flex flex-col items-center justify-center p-8 text-center animate-fade-in-up overflow-y-auto max-w-2xl mx-auto', className)}>
      {/* Insignia visual hero con brillo ambiental sutil */}
      <div className="relative mb-5 group">
        <div className="absolute -inset-2 bg-gradient-to-r from-graphite-200/50 to-graphite-300/30 rounded-3xl blur-md opacity-70 group-hover:opacity-100 transition-opacity duration-300" />
        <div className="relative w-20 h-20 rounded-2xl bg-surface border border-border/80 flex items-center justify-center text-graphite-900 shadow-sm transition-transform duration-300 group-hover:scale-105">
          {Icon ? (
            <Icon className="w-8 h-8 text-graphite-800" />
          ) : (
            <span className="text-2xl font-bold font-mono tracking-tight">{badgeText || '18'}</span>
          )}
        </div>
      </div>

      <h3 className="text-lg font-bold text-graphite-950 tracking-tight">
        {title}
      </h3>
      
      {description && (
        <p className="text-xs text-neutralText-secondary max-w-md mt-1.5 mb-6 leading-relaxed">
          {description}
        </p>
      )}

      {actions && (
        <div className="flex items-center flex-wrap justify-center gap-3">
          {actions}
        </div>
      )}
    </div>
  );
}
