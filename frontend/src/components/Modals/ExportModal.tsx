import { useState } from 'react';
import { FileText, FileDown, FileCode, FileJson, Type, FileType } from 'lucide-react';
import { Modal } from '../Common/Modal';
import { useUIStore } from '../../store/uiStore';
import { useDocumentStore } from '../../store/documentStore';
import { exportDocument, exportLocally } from '../../utils/export';
import { ExportFormat } from '../../types';

const formats: { format: ExportFormat; icon: React.ReactNode; label: string; desc: string }[] = [
  { format: 'pdf', icon: <FileText size={20} />, label: 'PDF', desc: 'Documento PDF profissional' },
  { format: 'docx', icon: <FileDown size={20} />, label: 'DOCX', desc: 'Microsoft Word' },
  { format: 'markdown', icon: <FileType size={20} />, label: 'Markdown', desc: 'Arquivo .md' },
  { format: 'html', icon: <FileCode size={20} />, label: 'HTML', desc: 'Página web' },
  { format: 'txt', icon: <Type size={20} />, label: 'TXT', desc: 'Texto puro' },
  { format: 'json', icon: <FileJson size={20} />, label: 'JSON', desc: 'Dados estruturados' },
];

export function ExportModal() {
  const open = useUIStore((s) => s.exportModalOpen);
  const setOpen = useUIStore((s) => s.setExportModalOpen);
  const doc = useDocumentStore((s) => s.getSelectedDocument());
  const [exporting, setExporting] = useState<string | null>(null);

  const handleExport = async (format: ExportFormat) => {
    if (!doc) return;
    setExporting(format);
    try {
      await exportDocument(doc.id, format, doc.title);
    } catch {
      exportLocally(doc, format);
    }
    setExporting(null);
    setOpen(false);
  };

  return (
    <Modal open={open} onClose={() => setOpen(false)} title="Exportar documento">
      <div className="grid grid-cols-2 gap-3">
        {formats.map(({ format, icon, label, desc }) => (
          <button
            key={format}
            onClick={() => handleExport(format)}
            disabled={exporting === format}
            className="flex flex-col items-center gap-2 p-4 rounded-xl border border-neutral-200 dark:border-neutral-800
              hover:border-neutral-300 dark:hover:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-900
              transition-all disabled:opacity-50"
          >
            <div className="text-neutral-600 dark:text-neutral-400">{icon}</div>
            <div className="text-sm font-medium text-neutral-900 dark:text-neutral-100">{label}</div>
            <div className="text-[10px] text-neutral-400">{desc}</div>
          </button>
        ))}
      </div>
      <p className="text-xs text-neutral-400 mt-4 text-center">
        O documento será baixado automaticamente
      </p>
    </Modal>
  );
}
