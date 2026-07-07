import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sidebar } from '../Sidebar/Sidebar';
import { RichEditor } from '../Editor/RichEditor';
import { PropertiesPanel } from '../PropertiesPanel/PropertiesPanel';
import { WritingAssistant } from '../WritingAssistant/WritingAssistant';
import { MobileNav } from './MobileNav';
import { ContextMenu } from '../Common/ContextMenu';
import { ExportModal } from '../Modals/ExportModal';
import { HistoryModal } from '../Modals/HistoryModal';
import { useUIStore } from '../../store/uiStore';
import { useKeyboard } from '../../hooks/useKeyboard';
import { useSpellcheckStore } from '../../store/spellcheckStore';
import { useIsMobile } from '../../hooks/useIsMobile';
import { PanelRightClose, PanelRightOpen, PanelLeftClose, PanelLeftOpen, Lightbulb, Menu, X } from 'lucide-react';

export function AppLayout() {
  const settings = useUIStore((s) => s.settings);
  const sidebarOpen = useUIStore((s) => s.sidebarOpen);
  const propertiesPanelOpen = useUIStore((s) => s.propertiesPanelOpen);
  const mobileMenuOpen = useUIStore((s) => s.mobileMenuOpen);
  const toggleSidebar = useUIStore((s) => s.toggleSidebar);
  const togglePropertiesPanel = useUIStore((s) => s.togglePropertiesPanel);
  const toggleMobileMenu = useUIStore((s) => s.toggleMobileMenu);
  const setSidebarOpen = useUIStore((s) => s.setSidebarOpen);
  const setMobileMenuOpen = useUIStore((s) => s.setMobileMenuOpen);
  const suggestionsPanelOpen = useSpellcheckStore((s) => s.suggestionsPanelOpen);
  const toggleSuggestionsPanel = useSpellcheckStore((s) => s.toggleSuggestionsPanel);
  const isMobile = useIsMobile();

  useKeyboard();

  useEffect(() => {
    document.documentElement.classList.toggle('dark', settings.darkMode);
  }, [settings.darkMode]);

  useEffect(() => {
    if (isMobile) {
      setSidebarOpen(false);
    }
  }, [isMobile, setSidebarOpen]);

  useEffect(() => {
    if (settings.fullScreen) {
      document.documentElement.requestFullscreen?.();
    } else {
      document.exitFullscreen?.();
    }
  }, [settings.fullScreen]);

  return (
    <div className={`h-screen flex overflow-hidden bg-white dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100
      ${settings.focusMode ? 'focus-mode' : ''}
      ${isMobile ? 'pb-[62px]' : ''}`}
    >
      {/* Mobile overlay */}
      <AnimatePresence>
        {isMobile && mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 z-30 bg-black/40 backdrop-blur-sm"
          />
        )}
      </AnimatePresence>

      {/* Sidebar toggle - desktop */}
      {!isMobile && !sidebarOpen && (
        <button
          onClick={toggleSidebar}
          className="fixed top-4 left-4 z-20 p-2 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200
            dark:border-neutral-800 shadow-sm hover:shadow-md transition-all text-neutral-500 hover:text-neutral-700"
        >
          <PanelLeftOpen size={18} />
        </button>
      )}

      {/* Sidebar toggle - mobile */}
      {isMobile && (
        <button
          onClick={toggleMobileMenu}
          className="fixed top-4 left-4 z-20 p-2 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200
            dark:border-neutral-800 shadow-sm hover:shadow-md transition-all text-neutral-500 hover:text-neutral-700"
        >
          {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      )}

      {/* Sidebar */}
      {!isMobile && (
        <AnimatePresence>
          {sidebarOpen && (
            <motion.aside
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 280, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.2, ease: 'easeInOut' }}
              className="shrink-0 overflow-hidden border-r border-neutral-100 dark:border-neutral-900"
            >
              <div className="w-[280px] h-full">
                <Sidebar />
              </div>
            </motion.aside>
          )}
        </AnimatePresence>
      )}

      {/* Mobile sidebar drawer */}
      {isMobile && (
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.aside
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="fixed left-0 top-0 z-40 h-full w-[280px] shadow-xl"
            >
              <Sidebar onClose={() => setMobileMenuOpen(false)} />
            </motion.aside>
          )}
        </AnimatePresence>
      )}

      {/* Main editor area */}
      <main className="flex-1 flex flex-col min-w-0 relative">
        {/* Top bar */}
        <div className="flex items-center justify-between px-4 py-1.5 border-b border-neutral-100 dark:border-neutral-900 bg-white/50 dark:bg-neutral-950/50">
          <div className="flex items-center gap-1">
            {!isMobile && sidebarOpen && (
              <button onClick={toggleSidebar} className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-600 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors">
                <PanelLeftClose size={16} />
              </button>
            )}
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={toggleSuggestionsPanel}
              className={`p-1.5 rounded-lg transition-colors
                ${suggestionsPanelOpen
                  ? 'text-amber-500 bg-amber-50 dark:bg-amber-500/10'
                  : 'text-neutral-400 hover:text-neutral-600 hover:bg-neutral-100 dark:hover:bg-neutral-800'
                }`}
              title="Assistente de escrita"
            >
              <Lightbulb size={16} />
            </button>
            <button
              onClick={togglePropertiesPanel}
              className={`p-1.5 rounded-lg transition-colors
                ${propertiesPanelOpen
                  ? 'text-neutral-600 bg-neutral-100 dark:text-neutral-300 dark:bg-neutral-800'
                  : 'text-neutral-400 hover:text-neutral-600 hover:bg-neutral-100 dark:hover:bg-neutral-800'
                }`}
            >
              {propertiesPanelOpen ? <PanelRightClose size={16} /> : <PanelRightOpen size={16} />}
            </button>
          </div>
        </div>
        <RichEditor />
      </main>

      {/* Writing Assistant panel */}
      <AnimatePresence>
        {suggestionsPanelOpen && <WritingAssistant />}
      </AnimatePresence>

      {/* Properties panel */}
      <PropertiesPanel />

      {/* Context menu */}
      <ContextMenu />

      {/* Mobile bottom nav */}
      {isMobile && <MobileNav />}

      {/* Modals */}
      <ExportModal />
      <HistoryModal />
    </div>
  );
}
