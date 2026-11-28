import React from 'react';
import { cn } from '../../shared/utils/classNames';

export function Select({
  label,
  options = [],
  error,
  className = '',
  id,
  ...props
}) {
  const selectId = id || props.name;

  return (
    <div className="w-full flex flex-col gap-1.5">
      {label && (
        <label htmlFor={selectId} className="text-xs font-medium text-neutralText-secondary">
          {label}
        </label>
      )}
      <select
        id={selectId}
        className={cn(
          'w-full px-3 py-1.5 text-sm bg-surface text-neutralText-primary border border-border rounded-md shadow-xs transition-colors',
          'focus:outline-none focus:border-graphite-600 focus:ring-1 focus:ring-graphite-600',
          'disabled:bg-surface-subtle disabled:text-neutralText-muted',
          error && 'border-red-500',
          className
        )}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && <span className="text-xs text-red-600 font-medium">{error}</span>}
    </div>
  );
}
