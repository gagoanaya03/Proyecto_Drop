import React from 'react';
import { cn } from '../../shared/utils/classNames';

export function Badge({
  children,
  variant = 'neutral',
  className = '',
  size = 'md'
}) {
  const variants = {
    neutral: 'bg-graphite-100 text-graphite-800 border-graphite-200',
    dark: 'bg-graphite-900 text-white border-transparent',
    success: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    warning: 'bg-amber-50 text-amber-800 border-amber-200',
    info: 'bg-blue-50 text-blue-800 border-blue-200'
  };

  const sizes = {
    sm: 'text-[10px] px-1.5 py-0.5',
    md: 'text-xs px-2 py-0.5'
  };

  return (
    <span
      className={cn(
        'inline-flex items-center font-medium rounded border',
        variants[variant],
        sizes[size],
        className
      )}
    >
      {children}
    </span>
  );
}
