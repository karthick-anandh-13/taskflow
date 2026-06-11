import { CheckCircle2, Circle, Clock, AlertTriangle, ListTodo } from 'lucide-react';
import { Skeleton } from '../ui';
import type { TaskStats } from '../../types';

interface StatsCardsProps {
  stats?: TaskStats;
  isLoading: boolean;
}

export function StatsCards({ stats, isLoading }: StatsCardsProps) {
  const cards = [
    {
      label: 'Total Tasks',
      value: stats?.total ?? 0,
      icon: <ListTodo size={18} />,
      color: 'from-brand-500/20 to-purple-500/10',
      iconColor: 'text-brand-400',
      border: 'border-brand-500/20',
    },
    {
      label: 'Todo',
      value: stats?.todo ?? 0,
      icon: <Circle size={18} />,
      color: 'from-slate-700/30 to-slate-800/10',
      iconColor: 'text-slate-400',
      border: 'border-slate-600/20',
    },
    {
      label: 'In Progress',
      value: stats?.inProgress ?? 0,
      icon: <Clock size={18} />,
      color: 'from-blue-500/20 to-cyan-500/10',
      iconColor: 'text-blue-400',
      border: 'border-blue-500/20',
    },
    {
      label: 'Done',
      value: stats?.done ?? 0,
      icon: <CheckCircle2 size={18} />,
      color: 'from-emerald-500/20 to-green-500/10',
      iconColor: 'text-emerald-400',
      border: 'border-emerald-500/20',
    },
    {
      label: 'Overdue',
      value: stats?.overdue ?? 0,
      icon: <AlertTriangle size={18} />,
      color: 'from-red-500/20 to-orange-500/10',
      iconColor: 'text-red-400',
      border: 'border-red-500/20',
    },
  ];

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="card p-4">
            <Skeleton className="h-4 w-20 mb-3" />
            <Skeleton className="h-8 w-12" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
      {cards.map((card) => (
        <div
          key={card.label}
          className={`relative card p-4 overflow-hidden border ${card.border} hover:shadow-card-hover transition-shadow`}
        >
          <div
            className={`absolute inset-0 bg-gradient-to-br ${card.color} opacity-60`}
          />
          <div className="relative">
            <div className={`mb-2 ${card.iconColor}`}>{card.icon}</div>
            <p className="text-2xl font-bold font-display text-white">{card.value}</p>
            <p className="text-xs text-slate-400 mt-0.5">{card.label}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
