import { api } from './api';
import { ExportFormat, Document } from '../types';

export async function exportDocument(documentId: string, format: ExportFormat, title: string): Promise<void> {
  try {
    const blob = await api.download(`/export/${documentId}/${format}`);
    const extMap: Record<ExportFormat, string> = {
      pdf: 'pdf', docx: 'docx', txt: 'txt',
      markdown: 'md', html: 'html', json: 'json',
    };
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title}.${extMap[format]}`;
    a.click();
    window.URL.revokeObjectURL(url);
  } catch (err) {
    console.error('Export failed:', err);
    throw err;
  }
}

export function exportLocally(doc: Document, format: ExportFormat): void {
  const extMap: Record<ExportFormat, string> = {
    pdf: 'pdf', docx: 'docx', txt: 'txt',
    markdown: 'md', html: 'html', json: 'json',
  };

  let content = '';
  let mime = 'text/plain';

  switch (format) {
    case 'html':
      content = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${doc.title}</title></head><body>${doc.content}</body></html>`;
      mime = 'text/html';
      break;
    case 'markdown':
      content = `# ${doc.title}\n\n${doc.content.replace(/<[^>]*>/g, '')}`;
      mime = 'text/markdown';
      break;
    case 'txt':
      content = `${doc.title}\n\n${doc.content.replace(/<[^>]*>/g, '')}`;
      break;
    case 'json':
      content = JSON.stringify(doc, null, 2);
      mime = 'application/json';
      break;
    default:
      content = doc.content;
  }

  const blob = new Blob([content], { type: mime });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${doc.title}.${extMap[format]}`;
  a.click();
  window.URL.revokeObjectURL(url);
}
