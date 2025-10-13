import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Notification {
    id: string;
    title: string;
    message: string;
    type: 'info' | 'success' | 'warning' | 'error';
    read: boolean;
    timestamp: Date;
    icon?: React.ReactNode;
    actionUrl?: string;
    metadata?: Record<string, any>;
}

interface NotificationState {
    notifications: Notification[];
    unreadCount: number;
    soundEnabled: boolean;
    desktopEnabled: boolean;

    // Actions
    addNotification: (notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) => void;
    markAsRead: (id: string) => void;
    markAllAsRead: () => void;
    removeNotification: (id: string) => void;
    clearAll: () => void;
    toggleSound: () => void;
    toggleDesktop: () => void;
    getUnreadNotifications: () => Notification[];
}

// Notification sound
const notificationSound = new Audio('/notification.mp3');

// Request desktop notification permission
const requestDesktopPermission = async () => {
    if ('Notification' in window && Notification.permission === 'default') {
        await Notification.requestPermission();
    }
};

export const useNotificationStore = create<NotificationState>()(
    persist(
        (set, get) => ({
            notifications: [],
            unreadCount: 0,
            soundEnabled: import.meta.env.VITE_ENABLE_SOUND_NOTIFICATIONS === 'true',
            desktopEnabled: import.meta.env.VITE_ENABLE_DESKTOP_NOTIFICATIONS === 'true',

            addNotification: (notification) => {
                const newNotification: Notification = {
                    ...notification,
                    id: `${Date.now()}-${Math.random()}`,
                    timestamp: new Date(),
                    read: false,
                };

                set((state) => ({
                    notifications: [newNotification, ...state.notifications].slice(0, 50), // Keep max 50
                    unreadCount: state.unreadCount + 1,
                }));

                // Play sound if enabled
                if (get().soundEnabled) {
                    notificationSound.play().catch(() => {
                        // Ignore errors if sound can't play
                    });
                }

                // Show desktop notification if enabled
                if (get().desktopEnabled && 'Notification' in window && Notification.permission === 'granted') {
                    new Notification(notification.title, {
                        body: notification.message,
                        icon: '/logo.png',
                        badge: '/logo.png',
                        tag: newNotification.id,
                    });
                }
            },

            markAsRead: (id) => {
                set((state) => {
                    const notification = state.notifications.find((n) => n.id === id);
                    if (!notification || notification.read) return state;

                    return {
                        notifications: state.notifications.map((n) =>
                            n.id === id ? { ...n, read: true } : n
                        ),
                        unreadCount: Math.max(0, state.unreadCount - 1),
                    };
                });
            },

            markAllAsRead: () => {
                set((state) => ({
                    notifications: state.notifications.map((n) => ({ ...n, read: true })),
                    unreadCount: 0,
                }));
            },

            removeNotification: (id) => {
                set((state) => {
                    const notification = state.notifications.find((n) => n.id === id);
                    return {
                        notifications: state.notifications.filter((n) => n.id !== id),
                        unreadCount: notification && !notification.read
                            ? Math.max(0, state.unreadCount - 1)
                            : state.unreadCount,
                    };
                });
            },

            clearAll: () => {
                set({
                    notifications: [],
                    unreadCount: 0,
                });
            },

            toggleSound: () => {
                set((state) => ({ soundEnabled: !state.soundEnabled }));
            },

            toggleDesktop: () => {
                set((state) => {
                    const newValue = !state.desktopEnabled;
                    if (newValue) {
                        requestDesktopPermission();
                    }
                    return { desktopEnabled: newValue };
                });
            },

            getUnreadNotifications: () => {
                return get().notifications.filter((n) => !n.read);
            },
        }),
        {
            name: 'notification-storage',
            partialize: (state) => ({
                soundEnabled: state.soundEnabled,
                desktopEnabled: state.desktopEnabled,
            }),
        }
    )
);

// Request permission on initialization
if (import.meta.env.VITE_ENABLE_DESKTOP_NOTIFICATIONS === 'true') {
    requestDesktopPermission();
}
