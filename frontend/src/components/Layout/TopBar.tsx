import React, { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Bell,
  Clock,
  ChevronRight,
  ShieldAlert,
  CheckCircle2,
  AlertCircle,
  X,
  ExternalLink,
} from 'lucide-react';
import clsx from 'clsx';
import { useAppStore } from '../../store/app';
import { useAuthStore } from '../../store/auth';

export const TopBar: React.FC = () => {
  const location = useLocation();
  const { user } = useAuthStore();
  const {
    notifications,
    markNotificationRead,
    clearNotifications,
    selectedProject,
    setSelectedProject,
  } = useAppStore();

  const [currentTime, setCurrentTime] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Update clock every second
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const iso = now.toISOString().replace('T', ' ').substring(0, 19) + ' UTC';
      setCurrentTime(iso);
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Compute breadcrumb
  const pathnames = location.pathname.split('/').filter((x) => x);
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <header className="h-16 bg-[#0a0e1a]/80 backdrop-blur-md border-b border-[#1e2d4a] px-6 flex items-center justify-between z-20 shrink-0">
      {/* Left side: Breadcrumb & Active Project tag */}
      <div className="flex items-center gap-3">
        <nav className="flex items-center gap-1.5 text-xs font-mono">
          <Link
            to="/dashboard"
            className="text-slate-400 hover:text-[#00ff88] transition-colors"
          >
            SYS
          </Link>

          {pathnames.map((name, index) => {
            const routeTo = `/${pathnames.slice(0, index + 1).join('/')}`;
            const isLast = index === pathnames.length - 1;

            return (
              <React.Fragment key={name}>
                <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
                {isLast ? (
                  <span className="text-[#00d4ff] font-semibold uppercase tracking-wider">
                    {name}
                  </span>
                ) : (
                  <Link
                    to={routeTo}
                    className="text-slate-400 hover:text-[#00ff88] transition-colors uppercase"
                  >
                    {name}
                  </Link>
                )}
              </React.Fragment>
            );
          })}
        </nav>

        {selectedProject && (
          <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#00d4ff]/10 border border-[#00d4ff]/30 text-xs font-mono text-[#00d4ff]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#00d4ff] animate-pulse" />
            <span className="font-semibold">{selectedProject.name}</span>
            <button
              onClick={() => setSelectedProject(null)}
              className="ml-1 text-slate-400 hover:text-white"
              title="Clear Project Filter"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        )}
      </div>

      {/* Center: Cyber Search Input */}
      <div className="hidden md:flex items-center relative w-72 lg:w-96">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
          <Search className="w-4 h-4" />
        </div>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="SEARCH ASSETS, CVEs, VULNS..."
          className="w-full bg-[#0f1629] border border-[#1e2d4a] focus:border-[#00ff88] focus:shadow-[0_0_12px_rgba(0,255,136,0.25)] rounded-lg pl-9 pr-8 py-1.5 text-xs font-mono text-slate-200 placeholder-slate-500 focus:outline-none transition-all duration-200"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-slate-500 hover:text-white"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Right side: Clock, Notifications, Profile */}
      <div className="flex items-center gap-4">
        {/* Real-time Clock */}
        <div className="hidden sm:flex items-center gap-2 text-slate-400 font-mono text-xs border border-[#1e2d4a] bg-[#0f1629]/70 px-3 py-1.5 rounded-lg shadow-inner">
          <Clock className="w-3.5 h-3.5 text-[#00ff88]" />
          <span className="tracking-wide text-slate-300">{currentTime}</span>
        </div>

        {/* Notification Bell with Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 rounded-lg border border-[#1e2d4a] hover:border-[#00ff88]/50 hover:bg-[#131c35] text-slate-300 hover:text-[#00ff88] transition-colors focus:outline-none"
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white font-mono text-[9px] font-bold rounded-full flex items-center justify-center animate-pulse shadow-[0_0_8px_#ff3b3b]">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Notification Menu */}
          <AnimatePresence>
            {showNotifications && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 mt-2 w-80 sm:w-96 bg-[#0f1629] border border-[#1e2d4a] rounded-xl shadow-[0_15px_40px_rgba(0,0,0,0.8),0_0_15px_rgba(0,255,136,0.1)] p-4 z-50"
              >
                <div className="flex items-center justify-between pb-3 border-b border-[#1e2d4a]">
                  <div className="flex items-center gap-2 font-mono text-xs font-semibold text-slate-200 uppercase">
                    <Bell className="w-4 h-4 text-[#00ff88]" />
                    <span>Security Alerts ({unreadCount})</span>
                  </div>
                  {notifications.length > 0 && (
                    <button
                      onClick={clearNotifications}
                      className="text-[10px] font-mono text-slate-400 hover:text-slate-200 transition-colors"
                    >
                      Clear All
                    </button>
                  )}
                </div>

                <div className="mt-3 space-y-2 max-h-72 overflow-y-auto pr-1">
                  {notifications.length === 0 ? (
                    <p className="text-center py-6 text-xs font-mono text-slate-500">
                      NO ACTIVE SECURITY NOTIFICATIONS
                    </p>
                  ) : (
                    notifications.map((n) => (
                      <div
                        key={n.id}
                        onClick={() => markNotificationRead(n.id)}
                        className={clsx(
                          'p-2.5 rounded-lg border transition-all cursor-pointer',
                          n.read
                            ? 'bg-[#0a0e1a]/40 border-transparent text-slate-400'
                            : 'bg-[#131c35]/80 border-[#1e2d4a] hover:border-[#00d4ff]/40 text-slate-200'
                        )}
                      >
                        <div className="flex items-start gap-2.5">
                          {n.type === 'alert' && (
                            <ShieldAlert className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                          )}
                          {n.type === 'success' && (
                            <CheckCircle2 className="w-4 h-4 text-[#00ff88] shrink-0 mt-0.5" />
                          )}
                          {(n.type === 'info' || n.type === 'warning') && (
                            <AlertCircle className="w-4 h-4 text-[#00d4ff] shrink-0 mt-0.5" />
                          )}

                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-semibold font-mono truncate">
                              {n.title}
                            </p>
                            <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">
                              {n.message}
                            </p>
                            <span className="text-[9px] font-mono text-slate-500 mt-1 block">
                              {n.timestamp}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* User Mini Profile */}
        <div className="flex items-center gap-2 pl-2 border-l border-[#1e2d4a]">
          <div className="w-8 h-8 rounded-lg overflow-hidden border border-[#00d4ff]/40 shadow-[0_0_8px_rgba(0,212,255,0.3)]">
            {user?.avatar ? (
              <img
                src={user.avatar}
                alt={user.username}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-[#131c35] flex items-center justify-center font-mono text-xs text-[#00d4ff]">
                RJ
              </div>
            )}
          </div>
          <div className="hidden xl:block">
            <p className="text-xs font-mono font-medium text-slate-200 leading-none">
              {user?.username}
            </p>
            <span className="text-[10px] font-mono text-[#00ff88] leading-none">
              ONLINE
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};
