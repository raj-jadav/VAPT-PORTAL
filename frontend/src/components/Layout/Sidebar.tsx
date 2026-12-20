import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  FolderOpen,
  ShieldAlert,
  CheckCircle,
  Upload,
  BarChart3,
  FileSearch,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Shield,
  Zap,
} from 'lucide-react';
import clsx from 'clsx';
import { useAuthStore } from '../../store/auth';
import { useAppStore } from '../../store/app';

export const Sidebar: React.FC = () => {
  const { user, logout } = useAuthStore();
  const { sidebarOpen, toggleSidebar, demoMode, toggleDemoMode } = useAppStore();
  const navigate = useNavigate();

  const navItems = [
    { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { label: 'Projects', path: '/projects', icon: FolderOpen },
    { label: 'Vulnerabilities', path: '/vulnerabilities', icon: ShieldAlert },
    { label: 'Mitigations', path: '/mitigations', icon: CheckCircle },
    { label: 'Upload Report', path: '/upload', icon: Upload },
    { label: 'Analytics', path: '/analytics', icon: BarChart3 },
    { label: 'Evidence', path: '/evidence', icon: FileSearch },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <motion.aside
      initial={false}
      animate={{ width: sidebarOpen ? 260 : 76 }}
      transition={{ duration: 0.25, ease: 'easeInOut' }}
      className="relative z-30 flex flex-col h-screen bg-[#0a0e1a]/95 backdrop-blur-xl border-r border-[#1e2d4a] text-slate-300 select-none shrink-0"
    >
      {/* Decorative cyber vertical edge line with glow */}
      <div className="absolute right-0 top-0 bottom-0 w-[1px] bg-gradient-to-b from-[#00d4ff]/40 via-[#00ff88]/30 to-[#8b5cf6]/20 pointer-events-none" />

      {/* Header / Logo */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-[#1e2d4a]/70">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="relative p-2 rounded-lg bg-[#00ff88]/10 border border-[#00ff88]/40 shadow-[0_0_12px_rgba(0,255,136,0.3)] shrink-0">
            <Shield className="w-5 h-5 text-[#00ff88]" />
            <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-[#00d4ff] animate-ping" />
          </div>

          <AnimatePresence>
            {sidebarOpen && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.15 }}
                className="whitespace-nowrap font-mono"
              >
                <div className="text-sm font-black tracking-wider text-white flex items-center gap-1">
                  <span className="text-[#00ff88]">VAPT</span>
                  <span className="text-slate-500">//</span>
                  <span className="text-[#00d4ff]">PORTAL</span>
                </div>
                <div className="text-[9px] tracking-widest text-[#00ff88]/80 font-semibold uppercase">
                  CYBER SEC ENGINE v2.4
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <button
          onClick={toggleSidebar}
          className="p-1.5 rounded-lg border border-[#1e2d4a] hover:border-slate-500 text-slate-400 hover:text-white transition-colors focus:outline-none"
          title={sidebarOpen ? 'Collapse Sidebar' : 'Expand Sidebar'}
        >
          {sidebarOpen ? (
            <ChevronLeft className="w-4 h-4" />
          ) : (
            <ChevronRight className="w-4 h-4" />
          )}
        </button>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 py-4 px-2 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                clsx(
                  'group relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-mono tracking-wider transition-all duration-200',
                  isActive
                    ? 'bg-[#00ff88]/15 text-[#00ff88] border border-[#00ff88]/50 shadow-[0_0_15px_rgba(0,255,136,0.25)] font-semibold'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-[#131c35]/70 border border-transparent hover:border-[#1e2d4a]'
                )
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={clsx(
                      'w-5 h-5 shrink-0 transition-transform group-hover:scale-110',
                      isActive ? 'text-[#00ff88]' : 'text-slate-400 group-hover:text-[#00d4ff]'
                    )}
                  />
                  {sidebarOpen && (
                    <span className="truncate uppercase font-medium">
                      {item.label}
                    </span>
                  )}
                  {isActive && (
                    <motion.div
                      layoutId="sidebar-active-indicator"
                      className="absolute right-1 top-2 bottom-2 w-1 rounded-full bg-[#00ff88] shadow-[0_0_8px_#00ff88]"
                    />
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Demo Mode Toggle & Status */}
      <div className="px-3 py-2 border-t border-[#1e2d4a]/70">
        <button
          onClick={toggleDemoMode}
          className={clsx(
            'w-full flex items-center justify-between p-2 rounded-lg text-xs font-mono border transition-all duration-200',
            demoMode
              ? 'bg-[#00d4ff]/10 border-[#00d4ff]/40 text-[#00d4ff]'
              : 'bg-slate-900 border-[#1e2d4a] text-slate-400'
          )}
          title="Toggle between standalone demo data and live API"
        >
          <div className="flex items-center gap-2">
            <Zap className={clsx('w-4 h-4', demoMode ? 'text-[#00d4ff]' : 'text-slate-500')} />
            {sidebarOpen && <span>DEMO MODE</span>}
          </div>
          {sidebarOpen && (
            <span
              className={clsx(
                'text-[10px] font-bold px-1.5 py-0.5 rounded uppercase',
                demoMode ? 'bg-[#00d4ff]/20 text-[#00d4ff]' : 'bg-slate-800 text-slate-500'
              )}
            >
              {demoMode ? 'ACTIVE' : 'OFF'}
            </span>
          )}
        </button>
      </div>

      {/* User profile & Logout */}
      <div className="p-3 border-t border-[#1e2d4a]/70 bg-[#060913]/60">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="relative w-8 h-8 rounded-full overflow-hidden border border-[#00ff88]/50 shadow-[0_0_8px_rgba(0,255,136,0.3)] shrink-0">
              {user?.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.username}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-[#131c35] flex items-center justify-center font-mono text-xs text-[#00ff88]">
                  {user?.username ? user.username.substring(0, 2).toUpperCase() : 'US'}
                </div>
              )}
            </div>

            <AnimatePresence>
              {sidebarOpen && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="overflow-hidden"
                >
                  <p className="text-xs font-mono font-semibold text-slate-200 truncate">
                    {user?.username || 'Guest Pentester'}
                  </p>
                  <p className="text-[10px] font-mono text-[#00ff88] truncate uppercase">
                    ROLE: {user?.role || 'Auditor'}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button
            onClick={handleLogout}
            className="p-1.5 rounded-lg border border-[#1e2d4a] hover:border-red-500/50 hover:bg-red-500/10 text-slate-400 hover:text-red-400 transition-colors focus:outline-none"
            title="Log Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </motion.aside>
  );
};
