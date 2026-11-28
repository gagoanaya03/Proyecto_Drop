import React from 'react';
import { cn } from '../../shared/utils/classNames';

export function Input({
  label,
  error,
  helperText,
  className = '',
  id,
  ...props
}) {
  const inputId = id || props.name;

  return (
    <div className="w-full flex flex-col gap-1.5">
      {label && (
        <label htmlFor={inputId} className="text-xs font-medium text-neutralText-secondary">
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={cn(
          'w-full px-3 py-1.5 text-sm bg-surface text-neutralText-primary border border-border rounded-md shadow-xs transition-colors',
          'placeholder:text-neutralText-muted focus:outline-none focus:border-graphite-600 focus:ring-1 focus:ring-graphite-600',
          'disabled:bg-surface-subtle disabled:text-neutralText-muted',
          error && 'border-red-500 focus:border-red-500 focus:ring-red-500',
          className
        )}
        {...props}
      />
      {error && <span className="text-xs text-red-600 font-medium">{error}</span>}
      {helperText && !error && <span className="text-xs text-neutralText-muted">{helperText}</span>}
    </div>
  );
}
