import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Combina condicionalmente clases de Tailwind CSS sin conflictos.
 */
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}
