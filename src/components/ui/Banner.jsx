import React from 'react';
import { cn } from '../../shared/utils/classNames.js';
import { Info, AlertTriangle, CheckCircle, ShieldAlert } from 'lucide-react';

export function Banner({
  variant = 'warning',
  icon: CustomIcon,
  title,
  badgeText,
  description,
  metadata,
  actions,
  className = ''
}) {
  const styles = {
    neutral: {
      container: 'bg-white border-border shadow-xs text-graphite-950',
      iconBox: 'bg-graphite-100 text-graphite-900 border border-border/80 shadow-2xs',
      badge: 'bg-graphite-100 text-graphite-800 border-graphite-200/80',
      divider: 'border-border/60',
      DefaultIcon: ShieldAlert
    },
    warning: {
      container: 'bg-white border-border shadow-xs text-graphite-950',
      iconBox: 'bg-graphite-100 text-graphite-900 border border-border/80 shadow-2xs',
      badge: 'bg-graphite-100 text-graphite-800 border-graphite-200/80',
      divider: 'border-border/60',
      DefaultIcon: ShieldAlert
    },
    info: {
      container: 'bg-gradient-to-b from-blue-50/80 via-white to-blue-50/30 border-blue-200/90 shadow-sm text-blue-950',
      iconBox: 'bg-blue-100 text-blue-800 border border-blue-200/60 shadow-2xs',
      badge: 'bg-blue-200/70 text-blue-900 border-blue-300/80',
      divider: 'border-blue-200/60',
      DefaultIcon: Info
    },
    danger: {
      container: 'bg-gradient-to-b from-red-50/80 via-white to-red-50/30 border-red-200/90 shadow-sm text-red-950',
      iconBox: 'bg-red-100 text-red-800 border border-red-200/60 shadow-2xs',
      badge: 'bg-red-200/70 text-red-900 border-red-300/80',
      divider: 'border-red-200/60',
      DefaultIcon: AlertTriangle
    },
    success: {
      container: 'bg-gradient-to-b from-emerald-50/80 via-white to-emerald-50/30 border-emerald-200/90 shadow-sm text-emerald-950',
      iconBox: 'bg-emerald-100 text-emerald-800 border border-emerald-200/60 shadow-2xs',
      badge: 'bg-emerald-200/70 text-emerald-900 border-emerald-300/80',
      divider: 'border-emerald-200/60',
      DefaultIcon: CheckCircle
    }
  };

  const current = styles[variant] || styles.warning;
  const IconComponent = CustomIcon || current.DefaultIcon;

  return (
    <div
      className={cn(
        'w-full max-w-2xl mx-auto mb-6 p-5 rounded-2xl border backdrop-blur-xs transition-all duration-200 animate-fade-in-up text-xs select-none',
        current.container,
        className
      )}
    >
      <div className="flex items-start justify-between gap-3 flex-wrap sm:flex-nowrap">
        <div className="flex items-start gap-3.5">
          <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-200 hover:scale-105', current.iconBox)}>
            <IconComponent className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              {title && (
                <h4 className="text-sm font-semibold text-graphite-950 tracking-tight">
                  {title}
                </h4>
              )}
              {badgeText && (
                <span className={cn('px-2 py-0.5 rounded-full text-[10px] font-semibold border', current.badge)}>
                  {badgeText}
                </span>
              )}
            </div>
            {description && (
              <p className="text-neutralText-secondary mt-1 leading-relaxed text-xs">
                {description}
              </p>
            )}
            {metadata && (
              <div className="flex items-center gap-3 mt-2.5 text-[11px] text-neutralText-muted font-mono flex-wrap">
                {metadata}
              </div>
            )}
          </div>
        </div>
      </div>

      {actions && (
        <div className={cn('flex items-center justify-end gap-2.5 mt-4 pt-3.5 border-t', current.divider)}>
          {actions}
        </div>
      )}
    </div>
  );
}
