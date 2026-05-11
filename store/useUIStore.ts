'use client';

import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

interface UIStore {
  // Theme
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  setTheme: (theme: 'dark' | 'light') => void;

  // Sidebar / Panels
  isJewelryPanelOpen: boolean;
  isControlsPanelOpen: boolean;
  isSettingsPanelOpen: boolean;
  toggleJewelryPanel: () => void;
  toggleControlsPanel: () => void;
  toggleSettingsPanel: () => void;
  closeAllPanels: () => void;

  // Modals
  activeModal: string | null;
  openModal: (modalId: string) => void;
  closeModal: () => void;

  // Notifications
  notifications: Notification[];
  addNotification: (notification: Omit<Notification, 'id' | 'createdAt'>) => void;
  removeNotification: (id: string) => void;
  clearNotifications: () => void;

  // Loading states
  globalLoading: boolean;
  setGlobalLoading: (loading: boolean) => void;

  // Camera settings
  showFPS: boolean;
  showTrackingOverlay: boolean;
  mirrorCamera: boolean;
  toggleShowFPS: () => void;
  toggleTrackingOverlay: () => void;
  toggleMirrorCamera: () => void;
}

interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message?: string;
  createdAt: Date;
  duration?: number;
}

export const useUIStore = create<UIStore>()(
  devtools(
    persist(
      (set, get) => ({
        theme: 'dark',
        isJewelryPanelOpen: true,
        isControlsPanelOpen: false,
        isSettingsPanelOpen: false,
        activeModal: null,
        notifications: [],
        globalLoading: false,
        showFPS: false,
        showTrackingOverlay: false,
        mirrorCamera: true,

        toggleTheme: () =>
          set((state) => ({ theme: state.theme === 'dark' ? 'light' : 'dark' })),
        setTheme: (theme) => set({ theme }),

        toggleJewelryPanel: () =>
          set((state) => ({ isJewelryPanelOpen: !state.isJewelryPanelOpen })),
        toggleControlsPanel: () =>
          set((state) => ({ isControlsPanelOpen: !state.isControlsPanelOpen })),
        toggleSettingsPanel: () =>
          set((state) => ({ isSettingsPanelOpen: !state.isSettingsPanelOpen })),
        closeAllPanels: () =>
          set({
            isJewelryPanelOpen: false,
            isControlsPanelOpen: false,
            isSettingsPanelOpen: false,
          }),

        openModal: (modalId) => set({ activeModal: modalId }),
        closeModal: () => set({ activeModal: null }),

        addNotification: (notification) => {
          const id = `notif-${Date.now()}`;
          const newNotification: Notification = {
            ...notification,
            id,
            createdAt: new Date(),
          };
          set((state) => ({
            notifications: [...state.notifications, newNotification],
          }));

          // Auto-remove after duration
          const duration = notification.duration ?? 5000;
          if (duration > 0) {
            setTimeout(() => {
              get().removeNotification(id);
            }, duration);
          }
        },

        removeNotification: (id) =>
          set((state) => ({
            notifications: state.notifications.filter((n) => n.id !== id),
          })),

        clearNotifications: () => set({ notifications: [] }),

        setGlobalLoading: (loading) => set({ globalLoading: loading }),

        toggleShowFPS: () => set((state) => ({ showFPS: !state.showFPS })),
        toggleTrackingOverlay: () =>
          set((state) => ({ showTrackingOverlay: !state.showTrackingOverlay })),
        toggleMirrorCamera: () =>
          set((state) => ({ mirrorCamera: !state.mirrorCamera })),
      }),
      {
        name: 'ui-store',
        partialize: (state) => ({
          theme: state.theme,
          showFPS: state.showFPS,
          showTrackingOverlay: state.showTrackingOverlay,
          mirrorCamera: state.mirrorCamera,
        }),
      }
    ),
    { name: 'ui-store' }
  )
);
