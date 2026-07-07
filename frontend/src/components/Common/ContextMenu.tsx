import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useUIStore } from '../../store/uiStore';
import { useDocumentStore } from '../../store/documentStore';

export function ContextMenu() {
  const menu = useUIStore((s) => s.contextMenu);
  const setContextMenu = useUIStore((s) => s.setContextMenu);
  const toggleFavorite = useDocumentStore((s) => s.toggleFavorite);
  const moveToTrash = useDocumentStore((s) => s.moveToTrash);
  const duplicateDocument = useDocumentStore((s) => s.duplicateDocument);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setContextMenu(null);
      }
    }
    if (menu) {
      document.addEventListener('mousedown', handleClick);
      return () => document.removeEventListener('mousedown', handleClick);
    }
  }, [menu, setContextMenu]);

  if (!menu) return null;

  const items = [
    { label: 'Favoritar', action: () => { toggleFavorite(menu.documentId); setContextMenu(null); } },
    { label: 'Duplicar', action: () => { duplicateDocument(menu.documentId); setContextMenu(null); } },
    { type: 'separator' as const },
    { label: 'Mover para lixeira', action: () => { moveToTrash(menu.documentId); setContextMenu(null); }, danger: true },
  ];

  return (
    <AnimatePresence>
      <motion.div
        ref={ref}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="fixed z-[100] w-56 bg-white dark:bg-neutral-900 rounded-xl shadow-xl border border-neutral-200 dark:border-neutral-800 py-1.5 overflow-hidden"
        style={{ left: menu.x, top: menu.y }}
      >
        {items.map((item, i) =>
          'type' in item ? (
            <div key={i} className="h-px bg-neutral-100 dark:bg-neutral-800 my-1" />
          ) : (
            <button
              key={i}
              onClick={item.action}
              className={`w-full px-4 py-2 text-left text-sm transition-colors
                ${item.danger
                  ? 'text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10'
                  : 'text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800'
                }`}
            >
              {item.label}
            </button>
          )
        )}
      </motion.div>
    </AnimatePresence>
  );
}
