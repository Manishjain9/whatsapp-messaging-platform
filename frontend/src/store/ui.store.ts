import create from 'zustand';

interface Notification {
  type: 'success' | 'error' | 'info' | 'warning';
  message: string;
}

interface UIStore {
  sidebarOpen: boolean;
  toggleSidebar: () => void;
  notification: Notification | null;
  showNotification: (notification: Notification) => void;
  clearNotification: () => void;
}

export const useUIStore = create<UIStore>((set) => ({
  sidebarOpen: true,
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),

  notification: null,
  showNotification: (notification) => set({ notification }),
  clearNotification: () => set({ notification: null }),
}));
