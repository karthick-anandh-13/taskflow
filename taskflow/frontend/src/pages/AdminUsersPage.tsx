import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Shield, Users, ToggleLeft, ToggleRight, CheckCircle2, XCircle } from 'lucide-react';
import api from '../services/api';
import { Button, Skeleton } from '../components/ui';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import type { User } from '../types';

function useAdminUsers() {
  return useQuery({
    queryKey: ['admin', 'users'],
    queryFn: async () => {
      const res = await api.get<{ data: (User & { _count: { tasks: number } })[] }>('/admin/users');
      return res.data.data;
    },
  });
}

function useToggleUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.patch(`/admin/users/${id}/toggle`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'users'] });
      toast.success('User status updated');
    },
    onError: () => toast.error('Failed to update user'),
  });
}

export function AdminUsersPage() {
  const { data: users, isLoading } = useAdminUsers();
  const toggleUser = useToggleUser();

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-lg bg-purple-500/15 border border-purple-500/20 flex items-center justify-center">
          <Shield size={16} className="text-purple-400" />
        </div>
        <div>
          <h1 className="font-display text-xl font-700 text-white">User Management</h1>
          <p className="text-slate-400 text-sm">Admin panel — manage all users</p>
        </div>
      </div>

      <div className="card overflow-hidden">
        {/* Table header */}
        <div className="grid grid-cols-[1fr_1fr_80px_80px_100px_80px] gap-4 px-4 py-3 bg-slate-800/50 border-b border-white/[0.06] text-xs font-semibold text-slate-500 uppercase tracking-wider">
          <span>User</span>
          <span>Email</span>
          <span>Role</span>
          <span>Tasks</span>
          <span>Joined</span>
          <span>Status</span>
        </div>

        {isLoading ? (
          <div className="divide-y divide-white/[0.04]">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="grid grid-cols-[1fr_1fr_80px_80px_100px_80px] gap-4 px-4 py-4">
                {Array.from({ length: 6 }).map((_, j) => (
                  <Skeleton key={j} className="h-4 w-full" />
                ))}
              </div>
            ))}
          </div>
        ) : (
          <div className="divide-y divide-white/[0.04]">
            {users?.map((user) => (
              <div
                key={user.id}
                className="grid grid-cols-[1fr_1fr_80px_80px_100px_80px] gap-4 px-4 py-3.5 items-center hover:bg-white/[0.02] transition-colors"
              >
                {/* User */}
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
                    {user.username.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-sm font-medium text-slate-200 truncate">
                    {user.username}
                  </span>
                </div>

                {/* Email */}
                <span className="text-sm text-slate-400 truncate">{user.email}</span>

                {/* Role */}
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full w-fit ${
                  user.role === 'ADMIN'
                    ? 'bg-purple-500/15 text-purple-300 border border-purple-500/20'
                    : 'bg-slate-700 text-slate-400 border border-white/10'
                }`}>
                  {user.role}
                </span>

                {/* Tasks count */}
                <div className="flex items-center gap-1.5 text-sm text-slate-400">
                  <Users size={12} />
                  {(user as any)._count?.tasks ?? 0}
                </div>

                {/* Joined */}
                <span className="text-xs text-slate-500">
                  {format(new Date(user.createdAt), 'MMM d, yyyy')}
                </span>

                {/* Active toggle */}
                <div className="flex items-center gap-2">
                  {user.isActive ? (
                    <CheckCircle2 size={14} className="text-emerald-400" />
                  ) : (
                    <XCircle size={14} className="text-red-400" />
                  )}
                  <button
                    onClick={() => toggleUser.mutate(user.id)}
                    disabled={toggleUser.isPending}
                    className="text-slate-500 hover:text-slate-300 transition-colors"
                    title={user.isActive ? 'Deactivate' : 'Activate'}
                  >
                    {user.isActive ? <ToggleRight size={18} className="text-emerald-400" /> : <ToggleLeft size={18} />}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <p className="text-xs text-slate-600 text-center">
        {users?.length ?? 0} total users
      </p>
    </div>
  );
}
