import { useState } from 'react';
import { Plus, LayoutGrid, List } from 'lucide-react';
import { useTasks } from '../hooks/useTasks';
import { TaskCard } from '../components/tasks/TaskCard';
import { TaskForm } from '../components/tasks/TaskForm';
import { TaskFiltersBar } from '../components/tasks/TaskFiltersBar';
import { Pagination } from '../components/tasks/Pagination';
import { Button, EmptyState, Skeleton } from '../components/ui';
import { cn, PRIORITY_CONFIG, STATUS_CONFIG, formatDueDate, isOverdue } from '../utils';
import type { Task, TaskFilters } from '../types';

const DEFAULT_FILTERS: TaskFilters = {
  page: 1,
  limit: 12,
  sortBy: 'createdAt',
  sortOrder: 'desc',
};

export function TasksPage() {
  const [filters, setFilters] = useState<TaskFilters>(DEFAULT_FILTERS);
  const [showCreate, setShowCreate] = useState(false);
  const [editTask, setEditTask] = useState<Task | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const { data, isLoading, isFetching } = useTasks(filters);
  const tasks = data?.data ?? [];
  const meta = data?.meta;

  const handleFiltersChange = (next: TaskFilters) => setFilters(next);
  const handleReset = () => setFilters(DEFAULT_FILTERS);

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="font-display text-2xl font-700 text-white">My Tasks</h1>
          <p className="text-slate-400 text-sm mt-0.5">
            {meta ? `${meta.total} task${meta.total !== 1 ? 's' : ''}` : 'Loading…'}
            {isFetching && !isLoading && (
              <span className="ml-2 text-brand-400 animate-pulse">Syncing…</span>
            )}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {/* View toggle */}
          <div className="flex items-center gap-1 p-1 bg-slate-900 rounded-lg border border-white/[0.06]">
            <button
              onClick={() => setViewMode('grid')}
              className={cn('p-1.5 rounded-md transition-colors', viewMode === 'grid' ? 'bg-brand-600 text-white' : 'text-slate-500 hover:text-slate-300')}
            >
              <LayoutGrid size={15} />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={cn('p-1.5 rounded-md transition-colors', viewMode === 'list' ? 'bg-brand-600 text-white' : 'text-slate-500 hover:text-slate-300')}
            >
              <List size={15} />
            </button>
          </div>
          <Button onClick={() => setShowCreate(true)}>
            <Plus size={16} /> New Task
          </Button>
        </div>
      </div>

      {/* Filters */}
      <TaskFiltersBar filters={filters} onChange={handleFiltersChange} onReset={handleReset} />

      {/* Content */}
      {isLoading ? (
        <div className={viewMode === 'grid' ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4' : 'space-y-3'}>
          {Array.from({ length: 9 }).map((_, i) => (
            <div key={i} className="card p-4 space-y-3">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          ))}
        </div>
      ) : tasks.length === 0 ? (
        <EmptyState
          icon={<span>🔍</span>}
          title="No tasks found"
          description={filters.search || filters.status || filters.priority
            ? 'Try adjusting your filters'
            : 'Create your first task to get started'}
          action={
            !filters.search && !filters.status && !filters.priority ? (
              <Button onClick={() => setShowCreate(true)}>
                <Plus size={16} /> Create Task
              </Button>
            ) : undefined
          }
        />
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} onEdit={setEditTask} />
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {tasks.map((task) => (
            <TaskListRow key={task.id} task={task} onEdit={setEditTask} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {meta && meta.totalPages > 1 && (
        <Pagination
          meta={meta}
          onPageChange={(page) => setFilters((f) => ({ ...f, page }))}
        />
      )}

      {/* Modals */}
      <TaskForm isOpen={showCreate} onClose={() => setShowCreate(false)} />
      <TaskForm isOpen={!!editTask} onClose={() => setEditTask(null)} task={editTask} />
    </div>
  );
}

function TaskListRow({ task, onEdit }: { task: Task; onEdit: (t: Task) => void }) {
  const priority = PRIORITY_CONFIG[task.priority];
  const status = STATUS_CONFIG[task.status];
  const overdue = isOverdue(task.dueDate, task.status);

  return (
    <div
      className="card px-4 py-3 flex items-center gap-4 hover:border-white/10 transition-all cursor-pointer group"
      onClick={() => onEdit(task)}
    >
      <div className={cn('w-2 h-2 rounded-full flex-shrink-0', priority.dot)} />
      <div className="flex-1 min-w-0">
        <p className={cn('text-sm font-medium truncate', task.status === 'DONE' && 'line-through text-slate-400')}>
          {task.title}
        </p>
        {task.description && (
          <p className="text-xs text-slate-500 truncate">{task.description}</p>
        )}
      </div>
      <div className="hidden sm:flex items-center gap-3 flex-shrink-0 text-xs">
        <span className={cn('badge border', status.color)}>{status.label}</span>
        <span className={cn('badge border', priority.color)}>{priority.label}</span>
        {task.dueDate && (
          <span className={cn('text-slate-500', overdue && 'text-red-400')}>
            {formatDueDate(task.dueDate)}
          </span>
        )}
        <span className="text-slate-600">@{task.owner.username}</span>
      </div>
    </div>
  );
}
