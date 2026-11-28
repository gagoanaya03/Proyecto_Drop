import React from 'react';
import { cn } from '../../shared/utils/classNames.js';
import { Loader2 } from 'lucide-react';

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  isLoading = false,
  type = 'button',
  onClick,
  icon: Icon,
  ...props
}) {
  const baseStyles = 'inline-flex items-center justify-center font-medium rounded-xl transition-all duration-200 cubic-bezier(0.16, 1, 0.3, 1) active:scale-[0.97] focus:outline-none focus:ring-2 focus:ring-graphite-400/40 focus:ring-offset-1 disabled:opacity-50 disabled:pointer-events-none select-none';

  const variants = {
    primary: 'bg-graphite-950 text-white hover:bg-graphite-900 active:bg-black shadow-xs hover:shadow-sm hover:-translate-y-0.25',
    secondary: 'bg-surface text-graphite-900 border border-border/90 hover:bg-graphite-50/90 hover:border-graphite-300 active:bg-graphite-100 shadow-2xs hover:shadow-xs',
    subtle: 'bg-graphite-100/80 text-graphite-900 hover:bg-graphite-200/90 active:bg-graphite-300/80',
    outline: 'bg-surface border border-border text-neutralText-primary hover:bg-surface-subtle hover:border-border-strong active:bg-graphite-100/70 shadow-2xs',
    ghost: 'text-neutralText-secondary hover:text-neutralText-primary hover:bg-graphite-100/70 active:bg-graphite-200/60',
    danger: 'bg-red-600 text-white hover:bg-red-700 active:bg-red-800 shadow-xs hover:shadow-sm hover:-translate-y-0.25',
    'danger-soft': 'bg-red-50 text-red-700 border border-red-200/80 hover:bg-red-100/80 active:bg-red-200/70'
  };

  const sizes = {
    sm: 'text-xs px-3 py-1.5 gap-1.5',
    md: 'text-sm px-4 py-2 gap-2',
    lg: 'text-base px-5 py-2.5 gap-2.5'
  };

  const isDisabled = disabled || isLoading;

  return (
    <button
      type={type}
      className={cn(baseStyles, variants[variant] || variants.primary, sizes[size], className)}
      disabled={isDisabled}
      onClick={onClick}
      {...props}
    >
      {isLoading ? (
        <Loader2 className={cn('animate-spin shrink-0', size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4')} />
      ) : (
        Icon && <Icon className={cn('shrink-0 transition-transform duration-150', size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4')} />
      )}
      {children}
    </button>
  );
}
