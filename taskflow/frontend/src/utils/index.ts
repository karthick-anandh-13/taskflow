import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { format, isToday, isTomorrow, isPast, differenceInDays } from 'date-fns';
import type { Priority, TaskStatus } from '../types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ─── Date helpers ─────────────────────────────────────────────────────────────

export function formatDueDate(dateStr?: string): string {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  if (isToday(date)) return 'Today';
  if (isTomorrow(date)) return 'Tomorrow';
  return format(date, 'MMM d, yyyy');
}

export function isDueSoon(dateStr?: string): boolean {
  if (!dateStr) return false;
  const date = new Date(dateStr);
  const days = differenceInDays(date, new Date());
  return days >= 0 && days <= 2;
}

export function isOverdue(dateStr?: string, status?: TaskStatus): boolean {
  if (!dateStr || status === 'DONE') return false;
  return isPast(new Date(dateStr));
}

// ─── Priority helpers ─────────────────────────────────────────────────────────

export const PRIORITY_CONFIG: Record<
  Priority,
  { label: string; color: string; dot: string }
> = {
  LOW: {
    label: 'Low',
    color: 'text-slate-400 bg-slate-400/10 border-slate-400/20',
    dot: 'bg-slate-400',
  },
  MEDIUM: {
    label: 'Medium',
    color: 'text-blue-400 bg-blue-400/10 border-blue-400/20',
    dot: 'bg-blue-400',
  },
  HIGH: {
    label: 'High',
    color: 'text-amber-400 bg-amber-400/10 border-amber-400/20',
    dot: 'bg-amber-400',
  },
  URGENT: {
    label: 'Urgent',
    color: 'text-red-400 bg-red-400/10 border-red-400/20',
    dot: 'bg-red-400',
  },
};

// ─── Status helpers ───────────────────────────────────────────────────────────

export const STATUS_CONFIG: Record<
  TaskStatus,
  { label: string; color: string; icon: string }
> = {
  TODO: {
    label: 'Todo',
    color: 'text-slate-300 bg-slate-700/50 border-slate-600/50',
    icon: '○',
  },
  IN_PROGRESS: {
    label: 'In Progress',
    color: 'text-brand-300 bg-brand-500/10 border-brand-500/30',
    icon: '◑',
  },
  DONE: {
    label: 'Done',
    color: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20',
    icon: '●',
  },
};

// ─── Error message extractor ──────────────────────────────────────────────────

export function getErrorMessage(error: unknown): string {
  if (error && typeof error === 'object') {
    const axiosError = error as { response?: { data?: { message?: string } }; message?: string };
    return (
      axiosError.response?.data?.message ||
      axiosError.message ||
      'An unexpected error occurred'
    );
  }
  return String(error);
}
