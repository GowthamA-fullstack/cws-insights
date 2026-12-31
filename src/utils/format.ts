import { DateFormatOption } from '../types';

export function formatCurrencyInr(value: number, compact = false): string {
  if (!Number.isFinite(value)) return '₹0';
  if (compact) {
    if (Math.abs(value) >= 10000000) return `₹${(value / 10000000).toFixed(2)} Cr`;
    if (Math.abs(value) >= 100000) return `₹${(value / 100000).toFixed(2)} L`;
    if (Math.abs(value) >= 1000) return `₹${(value / 1000).toFixed(1)}k`;
  }
  return `₹${Math.round(value).toLocaleString('en-IN')}`;
}

export function formatNumber(value: number, compact = false): string {
  if (!Number.isFinite(value)) return '0';
  if (compact) {
    if (Math.abs(value) >= 1000000) return `${(value / 1000000).toFixed(2)}M`;
    if (Math.abs(value) >= 1000) return `${(value / 1000).toFixed(1)}k`;
  }
  return Math.round(value).toLocaleString('en-IN');
}

export function formatPercent(value: number, decimals = 1): string {
  if (!Number.isFinite(value)) return '0%';
  return `${value.toFixed(decimals)}%`;
}

export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return '0s';
  const mins = Math.floor(seconds / 60);
  const secs = Math.round(seconds % 60);
  return mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
}

export function formatDate(isoOrDate: string | undefined, format: DateFormatOption = 'DD/MM/YYYY'): string {
  if (!isoOrDate) return 'Never';
  const dt = new Date(isoOrDate);
  if (Number.isNaN(dt.getTime())) return isoOrDate;
  const dd = String(dt.getDate()).padStart(2, '0');
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const yyyy = dt.getFullYear();
  if (format === 'YYYY-MM-DD') return `${yyyy}-${mm}-${dd}`;
  if (format === 'DD MMM YYYY') {
    const mon = dt.toLocaleString('en-IN', { month: 'short' });
    return `${dd} ${mon} ${yyyy}`;
  }
  return `${dd}/${mm}/${yyyy}`;
}
