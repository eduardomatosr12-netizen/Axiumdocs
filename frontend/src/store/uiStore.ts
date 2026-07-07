import { create } from 'zustand';
import { AppSettings } from '../types';

interface UIState {
  settings: AppSettings;
  sidebarOpen: boolean;
  propertiesPanelOpen: boolean;
  exportModalOpen: boolean;
  importModalOpen: boolean;
  historyModalOpen: boolean;
  mobileMenuOpen: boolean;
  contextMenu: { x: number; y: number; documentId: string } | null;

  toggleDarkMode: () => void;
  toggleFocusMode: () => void;
  toggleFullScreen: () => void;
  toggleSidebar: () => void;
  togglePropertiesPanel: () => void;
  setSidebarOpen: (open: boolean) => void;
  setPropertiesPanelOpen: (open: boolean) => void;
  setExportModalOpen: (open: boolean) => void;
  setImportModalOpen: (open: boolean) => void;
  setHistoryModalOpen: (open: boolean) => void;
  setMobileMenuOpen: (open: boolean) => void;
  toggleMobileMenu: () => void;
  setContextMenu: (menu: { x: number; y: number; documentId: string } | null) => void;
  setFontSize: (size: number) => void;
  setFontFamily: (family: string) => void;
}

const getInitialDark = () => {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
};

export const useUIStore = create<UIState>((set) => ({
  settings: {
    darkMode: getInitialDark(),
    focusMode: false,
    fullScreen: false,
    sidebarWidth: 280,
    propertiesPanelOpen: true,
    fontSize: 16,
    fontFamily: 'Inter, system-ui, sans-serif',
  },
  sidebarOpen: true,
  propertiesPanelOpen: true,
  exportModalOpen: false,
  importModalOpen: false,
  historyModalOpen: false,
  mobileMenuOpen: false,
  contextMenu: null,

  toggleDarkMode: () =>
    set((s) => {
      const dark = !s.settings.darkMode;
      document.documentElement.classList.toggle('dark', dark);
      return { settings: { ...s.settings, darkMode: dark } };
    }),

  toggleFocusMode: () =>
    set((s) => ({ settings: { ...s.settings, focusMode: !s.settings.focusMode } })),

  toggleFullScreen: () =>
    set((s) => ({ settings: { ...s.settings, fullScreen: !s.settings.fullScreen } })),

  toggleSidebar: () =>
    set((s) => ({ sidebarOpen: !s.sidebarOpen })),

  togglePropertiesPanel: () =>
    set((s) => ({ propertiesPanelOpen: !s.propertiesPanelOpen, settings: { ...s.settings, propertiesPanelOpen: !s.settings.propertiesPanelOpen } })),

  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  setPropertiesPanelOpen: (open) => set({ propertiesPanelOpen: open, settings: { ...get().settings, propertiesPanelOpen: open } }),
  setExportModalOpen: (open) => set({ exportModalOpen: open }),
  setImportModalOpen: (open) => set({ importModalOpen: open }),
  setHistoryModalOpen: (open) => set({ historyModalOpen: open }),
  setMobileMenuOpen: (open) => set({ mobileMenuOpen: open }),
  toggleMobileMenu: () => set((s) => ({ mobileMenuOpen: !s.mobileMenuOpen })),
  setContextMenu: (menu) => set({ contextMenu: menu }),
  setFontSize: (size) => set((s) => ({ settings: { ...s.settings, fontSize: size } })),
  setFontFamily: (family) => set((s) => ({ settings: { ...s.settings, fontFamily: family } })),
}));
