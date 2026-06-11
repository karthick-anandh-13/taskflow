import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { getSocket, SocketEvents } from '../services/socket.service';
import { taskKeys } from './useTasks';
import { useAuth } from '../store/AuthContext';
import type { Task } from '../types';
import toast from 'react-hot-toast';

/**
 * Subscribes to real-time task events via Socket.IO and syncs the
 * TanStack Query cache so all connected clients stay up to date.
 */
export function useRealtimeSync() {
  const qc = useQueryClient();
  const { isAuthenticated, user } = useAuth();

  useEffect(() => {
    if (!isAuthenticated) return;

    const socket = getSocket();

    // Helper: check if this event was triggered by current user (to avoid double-update)
    const isSelf = (userId: string) => userId === user?.id;

    // ── Task Created ──────────────────────────────────────────────────────────
    socket.on(SocketEvents.TASK_CREATED, ({ task, userId }: { task: Task; userId: string }) => {
      // Invalidate list so it refetches with the new task
      qc.invalidateQueries({ queryKey: taskKeys.lists() });
      qc.invalidateQueries({ queryKey: taskKeys.stats() });

      if (!isSelf(userId)) {
        toast(`📋 New task: "${task.title}"`, { duration: 3000 });
      }
    });

    // ── Task Updated / Status Changed ─────────────────────────────────────────
    const handleUpdate = ({ task, userId }: { task: Task; userId: string }) => {
      // Update specific item in cache if it exists
      qc.setQueryData<Task>(taskKeys.detail(task.id), task);

      // Update item in all list caches
      qc.setQueriesData<{ data: Task[]; meta: unknown }>(
        { queryKey: taskKeys.lists() },
        (old) => {
          if (!old) return old;
          return {
            ...old,
            data: old.data.map((t) => (t.id === task.id ? task : t)),
          };
        }
      );
      qc.invalidateQueries({ queryKey: taskKeys.stats() });

      if (!isSelf(userId)) {
        toast(`✏️ Task updated: "${task.title}"`, { duration: 3000 });
      }
    };

    socket.on(SocketEvents.TASK_UPDATED, handleUpdate);
    socket.on(SocketEvents.TASK_STATUS_CHANGED, handleUpdate);

    // ── Task Deleted ──────────────────────────────────────────────────────────
    socket.on(
      SocketEvents.TASK_DELETED,
      ({ taskId, userId }: { taskId: string; userId: string }) => {
        // Remove from all list caches
        qc.setQueriesData<{ data: Task[]; meta: unknown }>(
          { queryKey: taskKeys.lists() },
          (old) => {
            if (!old) return old;
            return { ...old, data: old.data.filter((t) => t.id !== taskId) };
          }
        );
        qc.removeQueries({ queryKey: taskKeys.detail(taskId) });
        qc.invalidateQueries({ queryKey: taskKeys.stats() });

        if (!isSelf(userId)) {
          toast('🗑️ A task was deleted', { duration: 3000 });
        }
      }
    );

    // ── Connection events ─────────────────────────────────────────────────────
    socket.on('connect', () => {
      // Refetch everything on reconnect to avoid stale data
      qc.invalidateQueries({ queryKey: taskKeys.all });
    });

    return () => {
      socket.off(SocketEvents.TASK_CREATED);
      socket.off(SocketEvents.TASK_UPDATED);
      socket.off(SocketEvents.TASK_STATUS_CHANGED);
      socket.off(SocketEvents.TASK_DELETED);
      socket.off('connect');
    };
  }, [isAuthenticated, user?.id, qc]);
}
