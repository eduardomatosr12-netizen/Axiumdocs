import { useEffect } from 'react';
import { useDocumentStore } from '../store/documentStore';
import { useUIStore } from '../store/uiStore';
import { useSpellcheckStore } from '../store/spellcheckStore';

export function useKeyboard() {
  const addDocument = useDocumentStore((s) => s.addDocument);
  const selectedDocId = useDocumentStore((s) => s.selectedDocId);
  const deleteDocument = useDocumentStore((s) => s.moveToTrash);
  const toggleDarkMode = useUIStore((s) => s.toggleDarkMode);
  const toggleSidebar = useUIStore((s) => s.toggleSidebar);
  const togglePropertiesPanel = useUIStore((s) => s.togglePropertiesPanel);
  const toggleFocusMode = useUIStore((s) => s.toggleFocusMode);
  const setExportModalOpen = useUIStore((s) => s.setExportModalOpen);
  const setHistoryModalOpen = useUIStore((s) => s.setHistoryModalOpen);
  const toggleSuggestionsPanel = useSpellcheckStore((s) => s.toggleSuggestionsPanel);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      const ctrl = e.ctrlKey || e.metaKey;

      if (ctrl && e.key === 'n') {
        e.preventDefault();
        addDocument();
      }

      if (ctrl && e.key === 'd' && selectedDocId) {
        e.preventDefault();
        useDocumentStore.getState().duplicateDocument(selectedDocId);
      }

      if (ctrl && e.key === 'Delete' && selectedDocId) {
        e.preventDefault();
        deleteDocument(selectedDocId);
      }

      if (ctrl && e.key === 's') {
        e.preventDefault();
        setExportModalOpen(true);
      }

      if (ctrl && e.key === 'p') {
        e.preventDefault();
        setExportModalOpen(true);
      }

      if (ctrl && e.shiftKey && e.key === 'P') {
        e.preventDefault();
        togglePropertiesPanel();
      }

      if (ctrl && e.key === '.') {
        e.preventDefault();
        toggleSidebar();
      }

      if (ctrl && e.key === 'b') {
        e.preventDefault();
        toggleDarkMode();
      }

      if (ctrl && e.shiftKey && e.key === 'F') {
        e.preventDefault();
        toggleFocusMode();
      }

      if (ctrl && e.shiftKey && e.key === 'H') {
        e.preventDefault();
        setHistoryModalOpen(true);
      }

      if (ctrl && e.shiftKey && e.key === 'W') {
        e.preventDefault();
        toggleSuggestionsPanel();
      }

      if (ctrl && e.key === '/') {
        e.preventDefault();
        // Show keyboard shortcuts help
      }

      if (e.key === 'Escape') {
        useUIStore.getState().setContextMenu(null);
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedDocId]);
}
