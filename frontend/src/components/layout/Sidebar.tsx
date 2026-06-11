import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  CheckSquare,
  Users,
  LogOut,
  Settings,
  Zap,
  ChevronRight,
} from 'lucide-react';
import { useAuth } from '../../store/AuthContext';
import { cn } from '../../utils';
import toast from 'react-hot-toast';

interface NavItem {
  to: string;
  icon: React.ReactNode;
  label: string;
  adminOnly?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { to: '/dashboard', icon: <LayoutDashboard size={18} />, label: 'Dashboard' },
  { to: '/tasks', icon: <CheckSquare size={18} />, label: 'My Tasks' },
  { to: '/admin/users', icon: <Users size={18} />, label: 'Users', adminOnly: true },
];

export function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    toast.success('Logged out');
    navigate('/login');
  };

  return (
    <aside className="w-64 shrink-0 h-screen flex flex-col bg-slate-900/80 border-r border-white/[0.06] backdrop-blur-xl">
      {/* Logo */}
      <div className="px-6 py-5 border-b border-white/[0.06]">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center shadow-glow">
            <Zap size={16} className="text-white" />
          </div>
          <span className="font-display text-lg font-700 text-white tracking-tight">
            TaskFlow
          </span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-widest text-slate-600">
          Menu
        </p>
        {NAV_ITEMS.map((item) => {
          if (item.adminOnly && user?.role !== 'ADMIN') return null;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  'group flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150',
                  isActive
                    ? 'bg-brand-500/15 text-brand-300 border border-brand-500/20'
                    : 'text-slate-400 hover:bg-white/5 hover:text-slate-100 border border-transparent'
                )
              }
            >
              {({ isActive }) => (
                <>
                  <span className={cn(isActive ? 'text-brand-400' : 'text-slate-500 group-hover:text-slate-300')}>
                    {item.icon}
                  </span>
                  <span className="flex-1">{item.label}</span>
                  {isActive && <ChevronRight size={14} className="text-brand-500" />}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* User section */}
      <div className="p-3 border-t border-white/[0.06]">
        <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-white/[0.03] mb-1">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
            {user?.username?.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-slate-100 truncate">{user?.username}</p>
            <p className="text-xs text-slate-500 truncate">{user?.role}</p>
          </div>
        </div>

        <div className="flex gap-1">
          <NavLink
            to="/settings"
            className="flex-1 btn-ghost text-xs py-1.5 px-2 rounded-lg justify-center"
          >
            <Settings size={14} />
          </NavLink>
          <button
            onClick={handleLogout}
            className="flex-1 btn-ghost text-xs py-1.5 px-2 rounded-lg justify-center text-red-400 hover:text-red-300 hover:bg-red-500/10"
          >
            <LogOut size={14} />
            <span>Sign out</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
