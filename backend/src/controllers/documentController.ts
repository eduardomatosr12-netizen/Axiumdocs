import { Request, Response } from 'express';

// In-memory store (will use Prisma when PostgreSQL is available)
interface Doc {
  id: string;
  title: string;
  content: string;
  icon: string;
  favorite: boolean;
  archived: boolean;
  trashed: boolean;
  folderId: string | null;
  tags: string[];
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

interface DocVersion {
  id: string;
  documentId: string;
  content: string;
  title: string;
  description: string;
  createdBy: string;
  createdAt: string;
}

const docs: Doc[] = [
  {
    id: '1',
    title: 'Bem-vindo ao Axium Docs',
    content: '<h2>Bem-vindo!</h2><p>Comece a escrever suas notas aqui.</p><p>Você pode usar <strong>negrito</strong>, <em>itálico</em> e muito mais.</p><ul><li>Crie listas</li><li>Adicione imagens</li><li>Exporte em PDF</li></ul>',
    icon: '📝', favorite: true, archived: false, trashed: false,
    folderId: null, tags: ['boas-vindas'], createdBy: 'user',
    createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  },
];

const versions: Record<string, DocVersion[]> = {};

let nextId = 100;

export const documentController = {
  getAll: (_req: Request, res: Response) => {
    res.json(docs);
  },

  getById: (req: Request, res: Response) => {
    const doc = docs.find((d) => d.id === req.params.id);
    if (!doc) return res.status(404).json({ error: 'Documento não encontrado' });
    res.json(doc);
  },

  create: (req: Request, res: Response) => {
    const { title, content, folderId } = req.body;
    const doc: Doc = {
      id: String(nextId++),
      title: title || 'Nova nota',
      content: content || '<p></p>',
      icon: '📄', favorite: false, archived: false, trashed: false,
      folderId: folderId || null, tags: [], createdBy: 'user',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    docs.unshift(doc);
    res.status(201).json(doc);
  },

  update: (req: Request, res: Response) => {
    const idx = docs.findIndex((d) => d.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Documento não encontrado' });

    const { title, content, icon, favorite, archived, trashed, folderId, tags } = req.body;

    // Save version before updating
    const prevDoc = docs[idx];
    if (prevDoc.content !== content && content !== undefined) {
      if (!versions[prevDoc.id]) versions[prevDoc.id] = [];
      versions[prevDoc.id].push({
        id: String(nextId++),
        documentId: prevDoc.id,
        content: prevDoc.content,
        title: prevDoc.title,
        description: `Versão de ${new Date().toLocaleString('pt-BR')}`,
        createdBy: 'user',
        createdAt: new Date().toISOString(),
      });
    }

    docs[idx] = {
      ...docs[idx],
      ...(title !== undefined && { title }),
      ...(content !== undefined && { content }),
      ...(icon !== undefined && { icon }),
      ...(favorite !== undefined && { favorite }),
      ...(archived !== undefined && { archived }),
      ...(trashed !== undefined && { trashed }),
      ...(folderId !== undefined && { folderId }),
      ...(tags !== undefined && { tags }),
      updatedAt: new Date().toISOString(),
    };

    res.json(docs[idx]);
  },

  delete: (req: Request, res: Response) => {
    const idx = docs.findIndex((d) => d.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Documento não encontrado' });
    docs.splice(idx, 1);
    delete versions[req.params.id];
    res.status(204).send();
  },

  getVersions: (req: Request, res: Response) => {
    res.json(versions[req.params.id] || []);
  },

  restoreVersion: (req: Request, res: Response) => {
    const { id, versionId } = req.params;
    const docVersions = versions[id];
    if (!docVersions) return res.status(404).json({ error: 'Versões não encontradas' });
    const version = docVersions.find((v) => v.id === versionId);
    if (!version) return res.status(404).json({ error: 'Versão não encontrada' });

    const doc = docs.find((d) => d.id === id);
    if (!doc) return res.status(404).json({ error: 'Documento não encontrado' });

    doc.content = version.content;
    doc.title = version.title;
    doc.updatedAt = new Date().toISOString();

    res.json(doc);
  },
};
