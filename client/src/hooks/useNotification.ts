import { create } from 'zustand';

export interface Notification {
  id: string;
  variant: 'success' | 'error' | 'warning' | 'info';
  title?: string;
  message: string;
  dismissible?: boolean;
  duration?: number;
}

interface NotificationStore {
  notifications: Notification[];
  addNotification: (notification: Omit<Notification, 'id'>) => void;
  removeNotification: (id: string) => void;
  clearAll: () => void;
}

export const useNotificationStore = create<NotificationStore>((set) => ({
  notifications: [],

  addNotification: (notification) => {
    const id = Date.now().toString();
    console.log('📢 Adding notification to store:', { id, ...notification });

    set((state) => {
      const newState = { notifications: [...state.notifications, { ...notification, id }] };
      console.log('📊 Store updated, total notifications:', newState.notifications.length);
      return newState;
    });

    // Auto-remove after duration
    if (notification.duration !== 0) {
      const duration = notification.duration || 5000;
      setTimeout(() => {
        console.log('🗑️ Auto-removing notification:', id);
        set((state) => ({
          notifications: state.notifications.filter((n) => n.id !== id),
        }));
      }, duration);
    }
  },

  removeNotification: (id) => {
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== id),
    }));
  },

  clearAll: () => {
    set({ notifications: [] });
  },
}));

// Helper hook for using notifications
export const useNotification = () => {
  const { addNotification } = useNotificationStore();

  return {
    success: (message: string, title?: string) => {
      addNotification({ variant: 'success', message, title });
    },
    error: (message: string, title?: string) => {
      addNotification({ variant: 'error', message, title });
    },
    warning: (message: string, title?: string) => {
      addNotification({ variant: 'warning', message, title });
    },
    info: (message: string, title?: string) => {
      console.log('ℹ️ Notification.info:', { message, title });
      addNotification({ variant: 'info', message, title });
    },
  };
};
