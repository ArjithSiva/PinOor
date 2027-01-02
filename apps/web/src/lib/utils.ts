import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
