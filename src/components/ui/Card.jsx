import React from 'react';
import { cn } from '../../shared/utils/classNames.js';

export function Card({
  children,
  className = '',
  variant = 'default',
  hover = false,
  ...props
}) {
  const variants = {
    default: 'bg-surface border border-border/80 shadow-2xs',
    premium: 'bg-surface border border-border/90 shadow-xs hover:border-graphite-300 hover:shadow-md',
    glass: 'glass-panel shadow-sm',
    ambient: 'bg-surface border border-border/80 ambient-glow-brand shadow-xs',
    subtle: 'bg-graphite-50/60 border border-border/70'
  };

  return (
    <div
      className={cn(
        'rounded-2xl transition-all duration-200 cubic-bezier(0.16, 1, 0.3, 1)',
        variants[variant] || variants.default,
        hover && 'hover:-translate-y-0.5 hover:shadow-md cursor-pointer',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ children, className = '', ...props }) {
  return (
    <div className={cn('p-5 pb-3 flex items-center justify-between', className)} {...props}>
      {children}
    </div>
  );
}

export function CardBody({ children, className = '', ...props }) {
  return (
    <div className={cn('p-5 pt-0 text-sm', className)} {...props}>
      {children}
    </div>
  );
}

export function CardFooter({ children, className = '', ...props }) {
  return (
    <div className={cn('p-5 pt-3 border-t border-border/60 flex items-center justify-end gap-2.5', className)} {...props}>
      {children}
    </div>
  );
}
