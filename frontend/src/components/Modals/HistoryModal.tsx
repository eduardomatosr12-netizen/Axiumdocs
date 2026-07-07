import { Modal } from '../Common/Modal';
import { useUIStore } from '../../store/uiStore';
import { useDocumentStore } from '../../store/documentStore';
import { formatDate } from '../../utils/format';
import { Clock, RotateCcw } from 'lucide-react';

export function HistoryModal() {
  const open = useUIStore((s) => s.historyModalOpen);
  const setOpen = useUIStore((s) => s.setHistoryModalOpen);
  const selectedDocId = useDocumentStore((s) => s.selectedDocId);
  const getVersions = useDocumentStore((s) => s.getVersions);
  const restoreVersion = useDocumentStore((s) => s.restoreVersion);

  const versions = selectedDocId ? getVersions(selectedDocId) : [];

  return (
    <Modal open={open} onClose={() => setOpen(false)} title="Histórico de versões" maxWidth="max-w-xl">
      {versions.length === 0 ? (
        <div className="text-center py-8">
          <Clock size={32} className="mx-auto text-neutral-300 mb-2" />
          <p className="text-sm text-neutral-500">Nenhuma versão anterior</p>
          <p className="text-xs text-neutral-400 mt-1">As versões são salvas automaticamente</p>
        </div>
      ) : (
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {[...versions].reverse().map((v) => (
            <div
              key={v.id}
              className="flex items-center justify-between p-3 rounded-lg border border-neutral-100 dark:border-neutral-800
                hover:bg-neutral-50 dark:hover:bg-neutral-900 transition-colors"
            >
              <div>
                <p className="text-sm font-medium text-neutral-900 dark:text-neutral-100">{v.description}</p>
                <p className="text-xs text-neutral-400 mt-0.5">{formatDate(v.createdAt)}</p>
              </div>
              <button
                onClick={() => { restoreVersion(v.documentId, v.id); setOpen(false); }}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg
                  text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 dark:text-neutral-400
                  dark:hover:text-neutral-100 dark:hover:bg-neutral-800 transition-colors"
              >
                <RotateCcw size={12} />
                Restaurar
              </button>
            </div>
          ))}
        </div>
      )}
    </Modal>
  );
}
