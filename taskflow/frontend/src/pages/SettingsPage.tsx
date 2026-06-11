import { useAuth } from '../store/AuthContext';
import { User, Mail, Shield, Calendar } from 'lucide-react';
import { format } from 'date-fns';

export function SettingsPage() {
  const { user } = useAuth();

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-2xl font-700 text-white">Settings</h1>
        <p className="text-slate-400 text-sm mt-0.5">Your account information</p>
      </div>

      <div className="card p-6 space-y-6">
        {/* Avatar */}
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center text-2xl font-bold text-white shadow-glow">
            {user?.username?.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="text-lg font-semibold text-white">{user?.username}</p>
            <p className="text-sm text-slate-400">{user?.email}</p>
          </div>
        </div>

        <hr className="border-white/[0.06]" />

        {/* Details */}
        <div className="space-y-4">
          {[
            { icon: <User size={16} />, label: 'Username', value: user?.username },
            { icon: <Mail size={16} />, label: 'Email', value: user?.email },
            { icon: <Shield size={16} />, label: 'Role', value: user?.role },
            { icon: <Calendar size={16} />, label: 'Member since', value: user?.createdAt ? format(new Date(user.createdAt), 'MMMM d, yyyy') : '—' },
          ].map((item) => (
            <div key={item.label} className="flex items-center gap-4">
              <div className="w-8 h-8 rounded-lg bg-slate-800 border border-white/[0.06] flex items-center justify-center text-slate-400 flex-shrink-0">
                {item.icon}
              </div>
              <div>
                <p className="text-xs text-slate-500">{item.label}</p>
                <p className="text-sm text-slate-200 font-medium">{item.value}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="pt-2 p-3 rounded-lg bg-slate-800/50 border border-white/[0.04]">
          <p className="text-xs text-slate-500">
            To change your password or email, contact your administrator.
            Profile editing will be available in a future release.
          </p>
        </div>
      </div>
    </div>
  );
}
