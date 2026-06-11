import { Search, SlidersHorizontal, X } from 'lucide-react';
import { Input, Select, Button } from '../ui';
import type { TaskFilters, TaskStatus, Priority } from '../../types';

interface TaskFiltersBarProps {
  filters: TaskFilters;
  onChange: (filters: TaskFilters) => void;
  onReset: () => void;
}

const STATUS_OPTIONS = [
  { value: '', label: 'All Statuses' },
  { value: 'TODO', label: 'Todo' },
  { value: 'IN_PROGRESS', label: 'In Progress' },
  { value: 'DONE', label: 'Done' },
];

const PRIORITY_OPTIONS = [
  { value: '', label: 'All Priorities' },
  { value: 'LOW', label: 'Low' },
  { value: 'MEDIUM', label: 'Medium' },
  { value: 'HIGH', label: 'High' },
  { value: 'URGENT', label: 'Urgent' },
];

const SORT_OPTIONS = [
  { value: 'createdAt', label: 'Date Created' },
  { value: 'updatedAt', label: 'Last Updated' },
  { value: 'dueDate', label: 'Due Date' },
  { value: 'priority', label: 'Priority' },
  { value: 'title', label: 'Title' },
];

const SORT_ORDER_OPTIONS = [
  { value: 'desc', label: 'Descending' },
  { value: 'asc', label: 'Ascending' },
];

export function TaskFiltersBar({ filters, onChange, onReset }: TaskFiltersBarProps) {
  const hasActive =
    filters.search || filters.status || filters.priority;

  return (
    <div className="card p-4 space-y-3">
      <div className="flex items-center gap-2 flex-wrap">
        <div className="flex-1 min-w-[200px]">
          <Input
            placeholder="Search tasks..."
            icon={<Search size={15} />}
            value={filters.search || ''}
            onChange={(e) => onChange({ ...filters, search: e.target.value, page: 1 })}
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="w-36">
            <Select
              options={STATUS_OPTIONS}
              value={filters.status || ''}
              onChange={(e) =>
                onChange({ ...filters, status: (e.target.value as TaskStatus) || undefined, page: 1 })
              }
            />
          </div>

          <div className="w-36">
            <Select
              options={PRIORITY_OPTIONS}
              value={filters.priority || ''}
              onChange={(e) =>
                onChange({ ...filters, priority: (e.target.value as Priority) || undefined, page: 1 })
              }
            />
          </div>

          <div className="w-36">
            <Select
              options={SORT_OPTIONS}
              value={filters.sortBy || 'createdAt'}
              onChange={(e) =>
                onChange({ ...filters, sortBy: e.target.value as TaskFilters['sortBy'] })
              }
            />
          </div>

          <div className="w-32">
            <Select
              options={SORT_ORDER_OPTIONS}
              value={filters.sortOrder || 'desc'}
              onChange={(e) =>
                onChange({ ...filters, sortOrder: e.target.value as 'asc' | 'desc' })
              }
            />
          </div>

          {hasActive && (
            <Button variant="ghost" size="sm" onClick={onReset} className="gap-1.5 text-slate-400">
              <X size={13} /> Clear
            </Button>
          )}
        </div>
      </div>

      {hasActive && (
        <div className="flex items-center gap-1.5 text-xs text-slate-500">
          <SlidersHorizontal size={11} />
          <span>Filters active:</span>
          {filters.search && (
            <span className="px-1.5 py-0.5 rounded bg-brand-500/10 text-brand-400 border border-brand-500/20">
              "{filters.search}"
            </span>
          )}
          {filters.status && (
            <span className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 border border-white/10">
              {filters.status}
            </span>
          )}
          {filters.priority && (
            <span className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 border border-white/10">
              {filters.priority}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
