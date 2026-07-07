import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, Plus, FileText, Star, Archive, Trash2, FolderClosed,
  ChevronDown, ChevronRight, MoreHorizontal, Settings,
} from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';
import { useUIStore } from '../../store/uiStore';
import { Button } from '../Common/Button';
import { formatRelative } from '../../utils/format';
import { Folder } from '../../types';

interface SidebarProps {
  onClose?: () => void;
}

export function Sidebar({ onClose }: SidebarProps) {
  const searchQuery = useDocumentStore((s) => s.searchQuery);
  const setSearchQuery = useDocumentStore((s) => s.setSearchQuery);
  const addDocument = useDocumentStore((s) => s.addDocument);
  const documents = useDocumentStore((s) => s.getFilteredDocuments);
  const selectedDocId = useDocumentStore((s) => s.selectedDocId);
  const setSelectedDocId = useDocumentStore((s) => s.setSelectedDocId);
  const toggleFavorite = useDocumentStore((s) => s.toggleFavorite);
  const activeView = useDocumentStore((s) => s.activeView);
  const setActiveView = useDocumentStore((s) => s.setActiveView);
  const folders = useDocumentStore((s) => s.folders);
  const setActiveFolderId = useDocumentStore((s) => s.setActiveFolderId);
  const activeFolderId = useDocumentStore((s) => s.activeFolderId);
  const addFolder = useDocumentStore((s) => s.addFolder);
  const setContextMenu = useUIStore((s) => s.setContextMenu);
  const toggleDarkMode = useUIStore((s) => s.toggleDarkMode);
  const settings = useUIStore((s) => s.settings);

  const [folderOpen, setFolderOpen] = useState(true);

  const handleContextMenu = (e: React.MouseEvent, docId: string) => {
    e.preventDefault();
    setContextMenu({ x: e.clientX, y: e.clientY, documentId: docId });
  };

  const navItems = [
    { icon: FileText, label: 'Todas as notas', view: 'all' as const },
    { icon: Star, label: 'Favoritos', view: 'favorites' as const },
    { icon: Archive, label: 'Arquivados', view: 'archived' as const },
    { icon: Trash2, label: 'Lixeira', view: 'trash' as const },
  ];

  const filteredDocs = documents();

  return (
    <div className="flex flex-col h-full bg-neutral-50 dark:bg-neutral-950 border-r border-neutral-100 dark:border-neutral-900">
      {/* Header */}
      <div className="p-4 border-b border-neutral-100 dark:border-neutral-900">
        <div className="flex items-center justify-between mb-3">
          <h1 className="text-lg font-bold text-neutral-900 dark:text-neutral-100">Axium Docs</h1>
          <Button variant="ghost" size="sm" onClick={toggleDarkMode} icon={<Settings size={16} />} />
        </div>

        {/* Search */}
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Pesquisar..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800
              rounded-xl text-neutral-900 dark:text-neutral-100 placeholder-neutral-400
              focus:outline-none focus:ring-2 focus:ring-neutral-300 dark:focus:ring-neutral-700 transition-all"
          />
        </div>

        {/* New note button */}
        <Button
          onClick={() => addDocument()}
          className="w-full mt-3"
          icon={<Plus size={16} />}
        >
          Nova nota
        </Button>
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-2 space-y-0.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.view;
            return (
              <button
                key={item.view}
                onClick={() => setActiveView(item.view)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors
                  ${isActive
                    ? 'bg-neutral-200 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 font-medium'
                    : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-900'
                  }`}
              >
                <Icon size={16} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Folders */}
        <div className="px-2">
          <button
            onClick={() => setFolderOpen(!folderOpen)}
            className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-neutral-500 dark:text-neutral-500 uppercase tracking-wider"
          >
            {folderOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
            Pastas
          </button>

          <AnimatePresence>
            {folderOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="space-y-0.5 overflow-hidden"
              >
                {folders
                  .filter((f) => !f.parentId)
                  .map((folder) => (
                    <FolderItem
                      key={folder.id}
                      folder={folder}
                      subfolders={folders.filter((f) => f.parentId === folder.id)}
                      isActive={activeFolderId === folder.id}
                      onSelect={() => setActiveFolderId(folder.id)}
                    />
                  ))}
                <button
                  onClick={() => {
                    const name = window.prompt('Nome da pasta:');
                    if (name) addFolder(name);
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2 text-sm text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-900 rounded-lg transition-colors"
                >
                  <Plus size={14} />
                  <span>Nova pasta</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Document list */}
        <div className="p-2 mt-2 space-y-0.5">
          {filteredDocs.length === 0 ? (
            <div className="px-3 py-8 text-center">
              <p className="text-sm text-neutral-400">Nenhuma nota encontrada</p>
            </div>
          ) : (
            filteredDocs.map((doc) => (
              <div
                key={doc.id}
                onClick={() => setSelectedDocId(doc.id)}
                onContextMenu={(e) => handleContextMenu(e, doc.id)}
                className={`group flex items-start gap-3 px-3 py-2.5 rounded-lg cursor-pointer transition-all
                  ${doc.id === selectedDocId
                    ? 'bg-white dark:bg-neutral-900 shadow-sm border border-neutral-200 dark:border-neutral-800'
                    : 'hover:bg-neutral-100 dark:hover:bg-neutral-900 border border-transparent'
                  }`}
              >
                <span className="text-lg mt-0.5">{doc.icon}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-medium text-neutral-900 dark:text-neutral-100 truncate">
                      {doc.title}
                    </h3>
                    {doc.favorite && <Star size={12} className="text-amber-500 shrink-0 fill-amber-500" />}
                  </div>
                  <p className="text-xs text-neutral-400 mt-0.5">{formatRelative(doc.updatedAt)}</p>
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); toggleFavorite(doc.id); }}
                  className={`opacity-0 group-hover:opacity-100 p-1 rounded transition-all
                    ${doc.favorite ? 'text-amber-500 opacity-100' : 'text-neutral-400 hover:text-amber-500'}`}
                >
                  <Star size={13} fill={doc.favorite ? 'currentColor' : 'none'} />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function FolderItem({
  folder, subfolders, isActive, onSelect,
}: {
  folder: Folder;
  subfolders: Folder[];
  isActive: boolean;
  onSelect: () => void;
}) {
  const [open, setOpen] = useState(true);

  return (
    <div>
      <button
        onClick={onSelect}
        onDoubleClick={() => setOpen(!open)}
        className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors
          ${isActive
            ? 'bg-neutral-200 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100'
            : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-900'
          }`}
      >
        <FolderClosed size={16} className="shrink-0" />
        <span className="truncate">{folder.name}</span>
        {subfolders.length > 0 && (
          <span className="ml-auto text-xs text-neutral-400">{subfolders.length}</span>
        )}
      </button>
      {subfolders.length > 0 && open && (
        <div className="ml-4 mt-0.5 space-y-0.5">
          {subfolders.map((sub) => (
            <FolderItem key={sub.id} folder={sub} subfolders={[]} isActive={false} onSelect={() => {}} />
          ))}
        </div>
      )}
    </div>
  );
}
