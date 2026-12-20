import { create } from 'zustand';
import { Project, NotificationItem } from '../types';

interface AppState {
  selectedProject: Project | null;
  sidebarOpen: boolean;
  darkMode: boolean;
  demoMode: boolean;
  notifications: NotificationItem[];
  
  setSelectedProject: (project: Project | null) => void;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  toggleDarkMode: () => void;
  toggleDemoMode: () => void;
  setDemoMode: (enabled: boolean) => void;
  addNotification: (notification: Omit<NotificationItem, 'id' | 'timestamp' | 'read'>) => void;
  markNotificationRead: (id: string) => void;
  clearNotifications: () => void;
}

const defaultNotifications: NotificationItem[] = [
  {
    id: 'notif-1',
    title: 'Critical CVE-2026-38291 Logged',
    message: 'Blind SQL Injection identified in statement export controller.',
    timestamp: '15m ago',
    read: false,
    type: 'alert',
  },
  {
    id: 'notif-2',
    title: 'Mitigation Verified',
    message: 'SSRF mitigation marked verified by Marcus Chen.',
    timestamp: '1h ago',
    read: false,
    type: 'success',
  },
  {
    id: 'notif-3',
    title: 'Scan Report Ingestion Complete',
    message: 'Burp Suite automated XML findings linked to Apex project.',
    timestamp: '3h ago',
    read: true,
    type: 'info',
  },
];

export const useAppStore = create<AppState>((set) => ({
  selectedProject: null,
  sidebarOpen: true,
  darkMode: true,
  demoMode: true, // Default to demo mode for guaranteed visual presentation
  notifications: defaultNotifications,

  setSelectedProject: (project) => set({ selectedProject: project }),
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  toggleDarkMode: () => set((state) => ({ darkMode: !state.darkMode })),
  toggleDemoMode: () => set((state) => ({ demoMode: !state.demoMode })),
  setDemoMode: (enabled) => set({ demoMode: enabled }),

  addNotification: (notification) =>
    set((state) => ({
      notifications: [
        {
          ...notification,
          id: 'notif-' + Date.now(),
          timestamp: 'Just now',
          read: false,
        },
        ...state.notifications,
      ],
    })),

  markNotificationRead: (id) =>
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      ),
    })),

  clearNotifications: () => set({ notifications: [] }),
}));
