import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar, Edit3, Type, AlignLeft, Clock, Tag, Star,
  Archive, Trash2, History, Copy, FileOutput, X,
} from 'lucide-react';
import { useDocumentStore } from '../../store/documentStore';
import { useUIStore } from '../../store/uiStore';
import { useSpellcheckStore } from '../../store/spellcheckStore';
import { formatDate, wordCount, charCount, readingTime } from '../../utils/format';
import { TextQuality } from '../WritingAssistant/TextQuality';
import { TextStats } from '../WritingAssistant/TextStats';
import { Button } from '../Common/Button';

export function PropertiesPanel() {
  const doc = useDocumentStore((s) => s.getSelectedDocument());
  const toggleFavorite = useDocumentStore((s) => s.toggleFavorite);
  const toggleArchive = useDocumentStore((s) => s.toggleArchive);
  const moveToTrash = useDocumentStore((s) => s.moveToTrash);
  const duplicateDocument = useDocumentStore((s) => s.duplicateDocument);
  const updateDocument = useDocumentStore((s) => s.updateDocument);
  const propertiesPanelOpen = useUIStore((s) => s.propertiesPanelOpen);
  const togglePropertiesPanel = useUIStore((s) => s.togglePropertiesPanel);
  const setExportModalOpen = useUIStore((s) => s.setExportModalOpen);
  const setHistoryModalOpen = useUIStore((s) => s.setHistoryModalOpen);

  const [tagInput, setTagInput] = useState('');

  if (!doc) return null;

  const addTag = () => {
    if (tagInput.trim() && !doc.tags.includes(tagInput.trim())) {
      updateDocument(doc.id, { tags: [...doc.tags, tagInput.trim()] });
      setTagInput('');
    }
  };

  const removeTag = (tag: string) => {
    updateDocument(doc.id, { tags: doc.tags.filter((t) => t !== tag) });
  };

  const stats = [
    { icon: Type, label: 'Palavras', value: wordCount(doc.content) },
    { icon: AlignLeft, label: 'Caracteres', value: charCount(doc.content) },
    { icon: Clock, label: 'Leitura', value: readingTime(doc.content) },
  ];

  return (
    <AnimatePresence>
      {propertiesPanelOpen && (
        <motion.div
          initial={{ width: 0, opacity: 0 }}
          animate={{ width: 280, opacity: 1 }}
          exit={{ width: 0, opacity: 0 }}
          transition={{ duration: 0.2, ease: 'easeInOut' }}
          className="border-l border-neutral-100 dark:border-neutral-900 bg-neutral-50/80 dark:bg-neutral-950/80 overflow-hidden"
        >
          <div className="w-[280px] h-full overflow-y-auto">
            <div className="flex items-center justify-between px-4 py-3 border-b border-neutral-100 dark:border-neutral-900">
              <h3 className="text-sm font-semibold text-neutral-700 dark:text-neutral-300">Propriedades</h3>
              <button onClick={togglePropertiesPanel} className="p-1 rounded text-neutral-400 hover:text-neutral-600 hover:bg-neutral-100 dark:hover:bg-neutral-800">
                <X size={14} />
              </button>
            </div>

            <div className="p-4 space-y-5">
              {/* Quality Score */}
              <div className="border-b border-neutral-100 dark:border-neutral-800 pb-4">
                <TextQuality />
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-3">
                {stats.map((s) => (
                  <div key={s.label} className="text-center">
                    <div className="flex items-center justify-center gap-1 text-neutral-500 mb-0.5">
                      <s.icon size={12} />
                    </div>
                    <div className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">
                      {typeof s.value === 'number' ? s.value.toLocaleString('pt-BR') : s.value}
                    </div>
                    <div className="text-[10px] text-neutral-400">{s.label}</div>
                  </div>
                ))}
              </div>

              {/* Text Stats */}
              <div className="border-t border-neutral-100 dark:border-neutral-800 pt-4">
                <TextStats />
              </div>

              {/* Dates */}
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs text-neutral-500">
                  <Calendar size={12} />
                  <span className="text-neutral-400">Criado em:</span>
                  <span className="text-neutral-700 dark:text-neutral-300">{formatDate(doc.createdAt)}</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-neutral-500">
                  <Edit3 size={12} />
                  <span className="text-neutral-400">Editado em:</span>
                  <span className="text-neutral-700 dark:text-neutral-300">{formatDate(doc.updatedAt)}</span>
                </div>
              </div>

              {/* Tags */}
              <div>
                <label className="flex items-center gap-1.5 text-xs font-medium text-neutral-500 mb-2">
                  <Tag size={12} /> Tags
                </label>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {doc.tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 px-2 py-0.5 text-xs rounded-full
                        bg-neutral-200 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300"
                    >
                      {tag}
                      <button onClick={() => removeTag(tag)} className="hover:text-red-500">
                        <X size={10} />
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-1">
                  <input
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && addTag()}
                    placeholder="Adicionar tag..."
                    className="flex-1 px-2 py-1.5 text-xs bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg
                      text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 outline-none focus:ring-1 focus:ring-neutral-400"
                  />
                  <Button variant="secondary" size="sm" onClick={addTag}>+</Button>
                </div>
              </div>

              {/* Actions */}
              <div className="space-y-1">
                <p className="text-xs font-medium text-neutral-500 mb-2">Ações</p>
                <ActionButton icon={<Star size={14} />} label={doc.favorite ? 'Remover dos favoritos' : 'Favoritar'} onClick={() => toggleFavorite(doc.id)} active={doc.favorite} activeColor="text-amber-500" />
                <ActionButton icon={<Archive size={14} />} label={doc.archived ? 'Desarquivar' : 'Arquivar'} onClick={() => toggleArchive(doc.id)} />
                <ActionButton icon={<History size={14} />} label="Histórico de versões" onClick={() => setHistoryModalOpen(true)} />
                <ActionButton icon={<Copy size={14} />} label="Duplicar" onClick={() => duplicateDocument(doc.id)} />
                <ActionButton icon={<FileOutput size={14} />} label="Exportar" onClick={() => setExportModalOpen(true)} />
                <ActionButton icon={<Trash2 size={14} />} label="Mover para lixeira" onClick={() => moveToTrash(doc.id)} danger />
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function ActionButton({
  icon, label, onClick, danger, active, activeColor,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  danger?: boolean;
  active?: boolean;
  activeColor?: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors
        ${danger
          ? 'text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10'
          : active
            ? `${activeColor} hover:bg-neutral-100 dark:hover:bg-neutral-800`
            : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800'
        }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}
