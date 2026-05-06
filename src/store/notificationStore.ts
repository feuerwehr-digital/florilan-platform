import { create } from 'zustand';

export type NotificationLevel = 'info' | 'success' | 'warning' | 'danger';

export interface Notification {
  id: string;
  title: string;
  body: string;
  level: NotificationLevel;
  read: boolean;
  createdAt: string;
  link?: string;
  icon?: string; // emoji or URL
}

interface NotificationState {
  notifications: Notification[];
  addNotification: (n: Omit<Notification, 'id' | 'read' | 'createdAt'>) => void;
  markRead: (id: string) => void;
  markAllRead: () => void;
  remove: (id: string) => void;
  clearAll: () => void;
}

let _idCounter = 1;

export const useNotificationStore = create<NotificationState>((set) => ({
  notifications: [
    {
      id: 'demo-1',
      title: 'Gerätewartung fällig',
      body: 'Atemschutzgerät AG-001 muss bis 01.03.2025 geprüft werden.',
      level: 'warning',
      read: false,
      createdAt: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
      link: '/geraetewartung',
      icon: '🔧',
    },
    {
      id: 'demo-2',
      title: 'Neues Mitglied beigetreten',
      body: 'Emma Schröder hat sich über das Mitgliedsantragsformular beworben.',
      level: 'info',
      read: false,
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
      link: '/verwaltung',
      icon: '👤',
    },
    {
      id: 'demo-3',
      title: 'Backup erfolgreich',
      body: 'Automatisches Backup wurde erfolgreich erstellt.',
      level: 'success',
      read: true,
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(),
      icon: '✅',
    },
  ],

  addNotification: (n) =>
    set((state) => ({
      notifications: [
        {
          ...n,
          id: `notif-${_idCounter++}`,
          read: false,
          createdAt: new Date().toISOString(),
        },
        ...state.notifications,
      ],
    })),

  markRead: (id) =>
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      ),
    })),

  markAllRead: () =>
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, read: true })),
    })),

  remove: (id) =>
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== id),
    })),

  clearAll: () => set({ notifications: [] }),
}));
