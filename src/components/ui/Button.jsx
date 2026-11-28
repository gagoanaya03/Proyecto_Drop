import React from 'react';
import { cn } from '../../shared/utils/classNames.js';

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  type = 'button',
  onClick,
  icon: Icon,
  ...props
}) {
  const baseStyles = 'inline-flex items-center justify-center font-medium rounded-md transition-all duration-150 active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-graphite-400 focus:ring-offset-1 disabled:opacity-50 disabled:pointer-events-none select-none';

  const variants = {
    primary: 'bg-graphite-900 text-white hover:bg-graphite-800 active:bg-graphite-950 shadow-xs hover:shadow-sm',
    secondary: 'bg-surface text-graphite-800 border border-border hover:bg-graphite-50 active:bg-graphite-100 shadow-xs',
    subtle: 'bg-graphite-100 text-graphite-900 hover:bg-graphite-200 active:bg-graphite-300',
    outline: 'border border-border text-neutralText-primary hover:bg-surface-subtle',
    ghost: 'text-neutralText-secondary hover:text-neutralText-primary hover:bg-surface-subtle',
    danger: 'bg-red-700 text-white hover:bg-red-800 active:bg-red-900 shadow-xs hover:shadow-sm'
  };

  const sizes = {
    sm: 'text-xs px-2.5 py-1.5 gap-1.5',
    md: 'text-sm px-3.5 py-2 gap-2',
    lg: 'text-base px-4 py-2.5 gap-2.5'
  };

  return (
    <button
      type={type}
      className={cn(baseStyles, variants[variant], sizes[size], className)}
      disabled={disabled}
      onClick={onClick}
      {...props}
    >
      {Icon && <Icon className={cn('shrink-0', size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4')} />}
      {children}
    </button>
  );
}
