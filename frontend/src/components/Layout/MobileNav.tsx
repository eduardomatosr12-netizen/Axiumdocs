import { FileText, Star, Archive, Trash2, Plus, PanelRightOpen, Lightbulb } from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';
import { useUIStore } from '../../store/uiStore';
import { useSpellcheckStore } from '../../store/spellcheckStore';

export function MobileNav() {
  const addDocument = useDocumentStore((s) => s.addDocument);
  const activeView = useDocumentStore((s) => s.activeView);
  const setActiveView = useDocumentStore((s) => s.setActiveView);
  const toggleSidebar = useUIStore((s) => s.toggleSidebar);
  const togglePropertiesPanel = useUIStore((s) => s.togglePropertiesPanel);
  const toggleSuggestionsPanel = useSpellcheckStore((s) => s.toggleSuggestionsPanel);

  const tabs = [
    { icon: FileText, view: 'all' as const, label: 'Notas' },
    { icon: Star, view: 'favorites' as const, label: 'Favoritos' },
    { icon: Archive, view: 'archived' as const, label: 'Arquivo' },
    { icon: Trash2, view: 'trash' as const, label: 'Lixeira' },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white dark:bg-neutral-950 border-t border-neutral-200 dark:border-neutral-800 safe-area-bottom">
      <div className="flex items-center justify-around px-2 py-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeView === tab.view;
          return (
            <button
              key={tab.view}
              onClick={() => setActiveView(tab.view)}
              className={`flex flex-col items-center gap-0.5 px-3 py-2 rounded-xl text-[10px] transition-colors
                ${isActive
                  ? 'text-neutral-900 dark:text-neutral-100'
                  : 'text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300'
                }`}
            >
              <Icon size={20} />
              <span>{tab.label}</span>
            </button>
          );
        })}
        <button
          onClick={() => { addDocument(); }}
          className="flex flex-col items-center gap-0.5 px-3 py-2 rounded-xl text-[10px] text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300 transition-colors"
        >
          <div className="w-9 h-9 rounded-full bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 flex items-center justify-center">
            <Plus size={18} />
          </div>
        </button>
      </div>
    </nav>
  );
}
