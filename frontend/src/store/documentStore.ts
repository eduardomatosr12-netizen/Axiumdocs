import { create } from 'zustand';
import { Document, DocumentVersion, Folder, Category, Attachment } from '../types';
import { generateId } from '../utils/format';

interface DocumentState {
  documents: Document[];
  versions: Record<string, DocumentVersion[]>;
  folders: Folder[];
  categories: Category[];
  attachments: Record<string, Attachment[]>;
  selectedDocId: string | null;
  searchQuery: string;
  activeFolderId: string | null;
  activeView: 'all' | 'favorites' | 'archived' | 'trash' | 'folder';

  setDocuments: (docs: Document[]) => void;
  addDocument: (doc?: Partial<Document>) => Document;
  updateDocument: (id: string, data: Partial<Document>) => void;
  deleteDocument: (id: string) => void;
  setSelectedDocId: (id: string | null) => void;
  setSearchQuery: (query: string) => void;

  addVersion: (docId: string, content: string, title: string) => void;
  getVersions: (docId: string) => DocumentVersion[];
  restoreVersion: (docId: string, versionId: string) => void;

  addFolder: (name: string, parentId?: string | null) => Folder;
  updateFolder: (id: string, data: Partial<Folder>) => void;
  deleteFolder: (id: string) => void;
  setActiveFolderId: (id: string | null) => void;

  toggleFavorite: (id: string) => void;
  toggleArchive: (id: string) => void;
  moveToTrash: (id: string) => void;
  restoreFromTrash: (id: string) => void;

  duplicateDocument: (id: string) => Document | null;
  moveDocument: (id: string, folderId: string | null) => void;

  getFilteredDocuments: () => Document[];
  getSelectedDocument: () => Document | undefined;
}

const SAMPLE_DOCS: Document[] = [
  {
    id: '1', title: 'Bem-vindo ao Axium Docs',
    content: '<h2>Bem-vindo!</h2><p>Comece a escrever suas notas aqui.</p><p>Você pode usar <strong>negrito</strong>, <em>itálico</em> e muito mais.</p><ul><li>Crie listas</li><li>Adicione imagens</li><li>Exporte em PDF</li></ul>',
    categoryId: null, tags: ['boas-vindas'], favorite: true, archived: false, trashed: false,
    icon: '📝', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
    createdBy: 'user', folderId: null, currentVersionId: null,
  },
  {
    id: '2', title: 'Nota de exemplo',
    content: '<p>Esta é uma nota de exemplo com <strong>formatação</strong>.</p><blockquote>Citação de exemplo</blockquote>',
    categoryId: null, tags: ['exemplo'], favorite: false, archived: false, trashed: false,
    icon: '📌', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
    createdBy: 'user', folderId: null, currentVersionId: null,
  },
];

const SAMPLE_FOLDERS: Folder[] = [
  { id: 'f1', name: 'Trabalho', parentId: null, icon: '💼', createdAt: new Date().toISOString() },
  { id: 'f2', name: 'Pessoal', parentId: null, icon: '🏠', createdAt: new Date().toISOString() },
  { id: 'f3', name: 'Projetos', parentId: 'f1', icon: '📋', createdAt: new Date().toISOString() },
];

export const useDocumentStore = create<DocumentState>((set, get) => ({
  documents: SAMPLE_DOCS,
  versions: {},
  folders: SAMPLE_FOLDERS,
  categories: [],
  attachments: {},
  selectedDocId: '1',
  searchQuery: '',
  activeFolderId: null,
  activeView: 'all',

  setDocuments: (docs) => set({ documents: docs }),

  addDocument: (partial) => {
    const doc: Document = {
      id: generateId(),
      title: 'Nova nota',
      content: '<p></p>',
      categoryId: null,
      tags: [],
      favorite: false,
      archived: false,
      trashed: false,
      icon: '📄',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: 'user',
      folderId: get().activeFolderId,
      currentVersionId: null,
      ...partial,
    };
    set((s) => ({ documents: [doc, ...s.documents], selectedDocId: doc.id }));
    return doc;
  },

  updateDocument: (id, data) =>
    set((s) => ({
      documents: s.documents.map((d) =>
        d.id === id ? { ...d, ...data, updatedAt: new Date().toISOString() } : d
      ),
    })),

  deleteDocument: (id) =>
    set((s) => ({ documents: s.documents.filter((d) => d.id !== id) })),

  setSelectedDocId: (id) => set({ selectedDocId: id }),

  setSearchQuery: (query) => set({ searchQuery: query }),

  addVersion: (docId, content, title) => {
    const version: DocumentVersion = {
      id: generateId(),
      documentId: docId,
      content,
      title,
      createdAt: new Date().toISOString(),
      createdBy: 'user',
      description: `Versão de ${new Date().toLocaleString('pt-BR')}`,
    };
    set((s) => ({
      versions: {
        ...s.versions,
        [docId]: [...(s.versions[docId] || []), version],
      },
    }));
  },

  getVersions: (docId) => get().versions[docId] || [],

  restoreVersion: (docId, versionId) => {
    const versions = get().versions[docId] || [];
    const version = versions.find((v) => v.id === versionId);
    if (version) {
      get().updateDocument(docId, {
        content: version.content,
        title: version.title,
      });
    }
  },

  addFolder: (name, parentId = null) => {
    const folder: Folder = {
      id: generateId(),
      name,
      parentId,
      icon: '📁',
      createdAt: new Date().toISOString(),
    };
    set((s) => ({ folders: [...s.folders, folder] }));
    return folder;
  },

  updateFolder: (id, data) =>
    set((s) => ({
      folders: s.folders.map((f) => (f.id === id ? { ...f, ...data } : f)),
    })),

  deleteFolder: (id) =>
    set((s) => ({
      folders: s.folders.filter((f) => f.id !== id),
      documents: s.documents.map((d) =>
        d.folderId === id ? { ...d, folderId: null } : d
      ),
    })),

  setActiveFolderId: (id) =>
    set({ activeFolderId: id, activeView: id ? 'folder' : 'all' }),

  toggleFavorite: (id) =>
    set((s) => ({
      documents: s.documents.map((d) =>
        d.id === id ? { ...d, favorite: !d.favorite } : d
      ),
    })),

  toggleArchive: (id) =>
    set((s) => ({
      documents: s.documents.map((d) =>
        d.id === id ? { ...d, archived: !d.archived } : d
      ),
    })),

  moveToTrash: (id) =>
    set((s) => ({
      documents: s.documents.map((d) =>
        d.id === id ? { ...d, trashed: true, archived: false } : d
      ),
    })),

  restoreFromTrash: (id) =>
    set((s) => ({
      documents: s.documents.map((d) =>
        d.id === id ? { ...d, trashed: false } : d
      ),
    })),

  duplicateDocument: (id) => {
    const doc = get().documents.find((d) => d.id === id);
    if (!doc) return null;
    const newDoc = {
      ...doc,
      id: generateId(),
      title: `${doc.title} (cópia)`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    set((s) => ({ documents: [newDoc, ...s.documents] }));
    return newDoc;
  },

  moveDocument: (id, folderId) =>
    set((s) => ({
      documents: s.documents.map((d) =>
        d.id === id ? { ...d, folderId } : d
      ),
    })),

  getFilteredDocuments: () => {
    const s = get();
    let docs = s.documents.filter((d) => !d.trashed);

    switch (s.activeView) {
      case 'favorites':
        docs = docs.filter((d) => d.favorite);
        break;
      case 'archived':
        docs = docs.filter((d) => d.archived);
        break;
      case 'trash':
        docs = s.documents.filter((d) => d.trashed);
        break;
      case 'folder':
        docs = docs.filter((d) => d.folderId === s.activeFolderId && !d.archived);
        break;
      default:
        docs = docs.filter((d) => !d.archived);
    }

    if (s.searchQuery) {
      const q = s.searchQuery.toLowerCase();
      docs = docs.filter(
        (d) =>
          d.title.toLowerCase().includes(q) ||
          d.content.toLowerCase().includes(q) ||
          d.tags.some((t) => t.toLowerCase().includes(q))
      );
    }

    return docs.sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  },

  getSelectedDocument: () => {
    const s = get();
    return s.documents.find((d) => d.id === s.selectedDocId);
  },
}));
