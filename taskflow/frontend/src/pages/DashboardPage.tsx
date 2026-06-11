import { useState } from 'react';
import { Plus, TrendingUp, Wifi, WifiOff } from 'lucide-react';
import { useAuth } from '../store/AuthContext';
import { useTaskStats, useTasks } from '../hooks/useTasks';
import { StatsCards } from '../components/tasks/StatsCards';
import { TaskCard } from '../components/tasks/TaskCard';
import { TaskForm } from '../components/tasks/TaskForm';
import { Button, EmptyState, Skeleton } from '../components/ui';
import { getSocket } from '../services/socket.service';
import { useEffect, useState as useSocketState } from 'react';
import type { Task } from '../types';

function useSocketStatus() {
  const [connected, setConnected] = useSocketState(false);
  useEffect(() => {
    const socket = getSocket();
    const onConnect = () => setConnected(true);
    const onDisconnect = () => setConnected(false);
    setConnected(socket.connected);
    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    return () => { socket.off('connect', onConnect); socket.off('disconnect', onDisconnect); };
  }, []);
  return connected;
}

export function DashboardPage() {
  const { user } = useAuth();
  const { data: stats, isLoading: statsLoading } = useTaskStats();
  const { data: recentData, isLoading: tasksLoading } = useTasks({ limit: 6, sortBy: 'createdAt', sortOrder: 'desc' });
  const [showCreate, setShowCreate] = useState(false);
  const [editTask, setEditTask] = useState<Task | null>(null);
  const socketConnected = useSocketStatus();

  const recentTasks = recentData?.data ?? [];

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="font-display text-2xl font-700 text-white">
            Good {getGreeting()},{' '}
            <span className="text-gradient">{user?.username}</span> 👋
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Here's what's happening with your tasks today.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {/* Real-time status */}
          <div className={`flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-full border ${
            socketConnected
              ? 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20'
              : 'text-slate-500 bg-slate-800 border-white/10'
          }`}>
            {socketConnected ? <Wifi size={11} /> : <WifiOff size={11} />}
            {socketConnected ? 'Live' : 'Offline'}
          </div>
          <Button onClick={() => setShowCreate(true)}>
            <Plus size={16} /> New Task
          </Button>
        </div>
      </div>

      {/* Stats */}
      <StatsCards stats={stats} isLoading={statsLoading} />

      {/* Priority breakdown */}
      {stats && (
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp size={16} className="text-brand-400" />
            <h2 className="text-sm font-semibold text-slate-200">Priority Breakdown</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Urgent', value: stats.byPriority.urgent, color: 'bg-red-500' },
              { label: 'High', value: stats.byPriority.high, color: 'bg-amber-500' },
              { label: 'Medium', value: stats.byPriority.medium, color: 'bg-blue-500' },
              { label: 'Low', value: stats.byPriority.low, color: 'bg-slate-500' },
            ].map((item) => {
              const pct = stats.total > 0 ? (item.value / stats.total) * 100 : 0;
              return (
                <div key={item.label} className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400">{item.label}</span>
                    <span className="text-slate-300 font-medium">{item.value}</span>
                  </div>
                  <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${item.color} rounded-full transition-all duration-500`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Recent tasks */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-slate-200">Recent Tasks</h2>
          <a href="/tasks" className="text-xs text-brand-400 hover:text-brand-300">
            View all →
          </a>
        </div>

        {tasksLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="card p-4 space-y-3">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            ))}
          </div>
        ) : recentTasks.length === 0 ? (
          <EmptyState
            icon={<span>📋</span>}
            title="No tasks yet"
            description="Create your first task to get started"
            action={
              <Button onClick={() => setShowCreate(true)}>
                <Plus size={16} /> Create Task
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {recentTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onEdit={(t) => setEditTask(t)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Modals */}
      <TaskForm isOpen={showCreate} onClose={() => setShowCreate(false)} />
      <TaskForm isOpen={!!editTask} onClose={() => setEditTask(null)} task={editTask} />
    </div>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}
