import { useState } from 'react';
import { Calendar, Tag, MoreVertical, Pencil, Trash2, ArrowRight } from 'lucide-react';
import type { Task, TaskStatus } from '../../types';
import { Badge } from '../ui';
import {
  cn,
  formatDueDate,
  isOverdue,
  isDueSoon,
  PRIORITY_CONFIG,
  STATUS_CONFIG,
} from '../../utils';
import { useUpdateTask, useDeleteTask } from '../../hooks/useTasks';

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
}

const STATUS_CYCLE: TaskStatus[] = ['TODO', 'IN_PROGRESS', 'DONE'];

export function TaskCard({ task, onEdit }: TaskCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const updateTask = useUpdateTask();
  const deleteTask = useDeleteTask();

  const priority = PRIORITY_CONFIG[task.priority];
  const status = STATUS_CONFIG[task.status];
  const overdue = isOverdue(task.dueDate, task.status);
  const dueSoon = isDueSoon(task.dueDate);

  const cycleStatus = () => {
    const idx = STATUS_CYCLE.indexOf(task.status);
    const next = STATUS_CYCLE[(idx + 1) % STATUS_CYCLE.length];
    updateTask.mutate({ id: task.id, data: { status: next } });
  };

  const handleDelete = () => {
    setMenuOpen(false);
    if (confirm(`Delete "${task.title}"?`)) {
      deleteTask.mutate(task.id);
    }
  };

  return (
    <div
      className={cn(
        'card p-4 group hover:border-white/10 transition-all duration-200 hover:shadow-card-hover',
        task.status === 'DONE' && 'opacity-60'
      )}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-start gap-3 flex-1 min-w-0">
          {/* Status toggle button */}
          <button
            onClick={cycleStatus}
            disabled={updateTask.isPending}
            className={cn(
              'mt-0.5 w-4 h-4 rounded-full border-2 flex-shrink-0 transition-all duration-200 hover:scale-110',
              task.status === 'TODO' && 'border-slate-500 hover:border-brand-400',
              task.status === 'IN_PROGRESS' && 'border-brand-400 bg-brand-400/20',
              task.status === 'DONE' && 'border-emerald-400 bg-emerald-400'
            )}
            title="Cycle status"
          />
          <h3
            className={cn(
              'text-sm font-medium text-slate-100 leading-snug',
              task.status === 'DONE' && 'line-through text-slate-400'
            )}
          >
            {task.title}
          </h3>
        </div>

        {/* Menu */}
        <div className="relative flex-shrink-0">
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="opacity-0 group-hover:opacity-100 btn-ghost p-1 rounded-md"
          >
            <MoreVertical size={14} />
          </button>
          {menuOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
              <div className="absolute right-0 top-6 z-20 w-36 card border border-white/10 shadow-xl py-1 animate-scale-in">
                <button
                  onClick={() => { setMenuOpen(false); onEdit(task); }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-xs text-slate-300 hover:bg-white/5 transition-colors"
                >
                  <Pencil size={12} /> Edit
                </button>
                <button
                  onClick={handleDelete}
                  className="w-full flex items-center gap-2 px-3 py-2 text-xs text-red-400 hover:bg-red-500/10 transition-colors"
                >
                  <Trash2 size={12} /> Delete
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Description */}
      {task.description && (
        <p className="text-xs text-slate-500 mb-3 line-clamp-2 ml-7">{task.description}</p>
      )}

      {/* Tags */}
      {task.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-3 ml-7">
          {task.tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] bg-slate-800 text-slate-400 border border-white/5"
            >
              <Tag size={8} />
              {tag}
            </span>
          ))}
          {task.tags.length > 3 && (
            <span className="text-[10px] text-slate-500">+{task.tags.length - 3}</span>
          )}
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between gap-2 ml-7">
        <div className="flex items-center gap-2">
          <Badge className={cn('text-[10px]', priority.color)}>
            <span className={cn('w-1.5 h-1.5 rounded-full', priority.dot)} />
            {priority.label}
          </Badge>
          <Badge className={cn('text-[10px]', status.color)}>
            {status.label}
          </Badge>
        </div>

        {task.dueDate && (
          <span
            className={cn(
              'flex items-center gap-1 text-[10px] font-medium',
              overdue ? 'text-red-400' : dueSoon ? 'text-amber-400' : 'text-slate-500'
            )}
          >
            <Calendar size={10} />
            {formatDueDate(task.dueDate)}
          </span>
        )}
      </div>

      {/* Owner */}
      <div className="mt-3 pt-3 border-t border-white/[0.04] ml-7 flex items-center justify-between">
        <span className="text-[10px] text-slate-600">
          @{task.owner.username}
        </span>
        <button
          onClick={() => onEdit(task)}
          className="opacity-0 group-hover:opacity-100 flex items-center gap-1 text-[10px] text-brand-400 hover:text-brand-300 transition-all"
        >
          Open <ArrowRight size={10} />
        </button>
      </div>
    </div>
  );
}
