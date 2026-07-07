import { Request, Response } from 'express';
import { generatePdf } from '../services/pdfService';
import { generateDocx } from '../services/docxService';

// In-memory document store (same as documentController)
interface Doc {
  id: string; title: string; content: string; icon: string;
  favorite: boolean; archived: boolean; trashed: boolean;
  folderId: string | null; tags: string[]; createdBy: string;
  createdAt: string; updatedAt: string;
}

const docs: Doc[] = [
  {
    id: '1', title: 'Bem-vindo ao Axium Docs',
    content: '<h2>Bem-vindo!</h2><p>Comece a escrever suas notas aqui.</p><p>Você pode usar <strong>negrito</strong>, <em>itálico</em> e muito mais.</p><ul><li>Crie listas</li><li>Adicione imagens</li><li>Exporte em PDF</li></ul>',
    icon: '📝', favorite: true, archived: false, trashed: false,
    folderId: null, tags: ['boas-vindas'], createdBy: 'user',
    createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  },
];

export const exportController = {
  exportPdf: async (req: Request, res: Response) => {
    try {
      const doc = docs.find((d) => d.id === req.params.id);
      if (!doc) return res.status(404).json({ error: 'Documento não encontrado' });

      const pdfBuffer = await generatePdf({
        title: doc.title,
        content: doc.content,
        createdAt: doc.createdAt,
        updatedAt: doc.updatedAt,
      });

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${doc.title}.pdf"`);
      res.send(pdfBuffer);
    } catch (err) {
      console.error('PDF generation error:', err);
      res.status(500).json({ error: 'Erro ao gerar PDF' });
    }
  },

  exportDocx: async (req: Request, res: Response) => {
    try {
      const doc = docs.find((d) => d.id === req.params.id);
      if (!doc) return res.status(404).json({ error: 'Documento não encontrado' });

      const docxBuffer = await generateDocx({
        title: doc.title,
        content: doc.content,
        createdAt: doc.createdAt,
        updatedAt: doc.updatedAt,
      });

      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
      res.setHeader('Content-Disposition', `attachment; filename="${doc.title}.docx"`);
      res.send(docxBuffer);
    } catch (err) {
      console.error('DOCX generation error:', err);
      res.status(500).json({ error: 'Erro ao gerar DOCX' });
    }
  },

  exportTxt: (req: Request, res: Response) => {
    const doc = docs.find((d) => d.id === req.params.id);
    if (!doc) return res.status(404).json({ error: 'Documento não encontrado' });

    const text = `${doc.title}\n${'='.repeat(doc.title.length)}\n\n${doc.content.replace(/<[^>]*>/g, '')}`;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${doc.title}.txt"`);
    res.send(text);
  },

  exportMarkdown: (req: Request, res: Response) => {
    const doc = docs.find((d) => d.id === req.params.id);
    if (!doc) return res.status(404).json({ error: 'Documento não encontrado' });

    // Simple HTML to Markdown conversion
    let md = doc.content
      .replace(/<h1[^>]*>(.*?)<\/h1>/gi, '# $1\n\n')
      .replace(/<h2[^>]*>(.*?)<\/h2>/gi, '## $1\n\n')
      .replace(/<h3[^>]*>(.*?)<\/h3>/gi, '### $1\n\n')
      .replace(/<h4[^>]*>(.*?)<\/h4>/gi, '#### $1\n\n')
      .replace(/<h5[^>]*>(.*?)<\/h5>/gi, '##### $1\n\n')
      .replace(/<h6[^>]*>(.*?)<\/h6>/gi, '###### $1\n\n')
      .replace(/<strong[^>]*>(.*?)<\/strong>/gi, '**$1**')
      .replace(/<em[^>]*>(.*?)<\/em>/gi, '*$1*')
      .replace(/<u[^>]*>(.*?)<\/u>/gi, '<u>$1</u>')
      .replace(/<s[^>]*>(.*?)<\/s>/gi, '~~$1~~')
      .replace(/<blockquote[^>]*>(.*?)<\/blockquote>/gis, '> $1\n\n')
      .replace(/<code[^>]*>(.*?)<\/code>/gi, '`$1`')
      .replace(/<pre[^>]*>(.*?)<\/pre>/gis, '```\n$1\n```\n\n')
      .replace(/<li[^>]*>(.*?)<\/li>/gi, '- $1\n')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<p[^>]*>(.*?)<\/p>/gi, '$1\n\n')
      .replace(/<[^>]*>/g, '')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/\n{3,}/g, '\n\n')
      .trim();

    const fullMd = `# ${doc.title}\n\n${md}`;
    res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${doc.title}.md"`);
    res.send(fullMd);
  },

  exportHtml: (req: Request, res: Response) => {
    const doc = docs.find((d) => d.id === req.params.id);
    if (!doc) return res.status(404).json({ error: 'Documento não encontrado' });

    const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${doc.title} - Axium Docs</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      line-height: 1.6; color: #1a1a1a; max-width: 800px; margin: 0 auto; padding: 40px 20px;
    }
    h1 { font-size: 2.5rem; font-weight: 700; margin-bottom: 0.5rem; }
    h2 { font-size: 2rem; font-weight: 600; margin-top: 2rem; margin-bottom: 0.5rem; }
    h3 { font-size: 1.5rem; font-weight: 600; margin-top: 1.5rem; margin-bottom: 0.5rem; }
    p { margin-bottom: 1rem; }
    .meta { color: #999; font-size: 0.875rem; margin-bottom: 2rem; }
    hr { border: none; border-top: 1px solid #e0e0e0; margin: 2rem 0; }
    blockquote { border-left: 4px solid #ddd; padding-left: 1rem; color: #666; font-style: italic; margin: 1rem 0; }
    pre { background: #f5f5f5; padding: 1rem; border-radius: 8px; overflow-x: auto; margin: 1rem 0; }
    code { background: #f0f0f0; padding: 0.2rem 0.4rem; border-radius: 4px; font-size: 0.875rem; }
    ul, ol { margin: 1rem 0; padding-left: 2rem; }
    li { margin-bottom: 0.25rem; }
    table { width: 100%; border-collapse: collapse; margin: 1rem 0; }
    th, td { border: 1px solid #ddd; padding: 0.5rem; text-align: left; }
    th { background: #f5f5f5; }
    img { max-width: 100%; height: auto; border-radius: 8px; margin: 1rem 0; }
    a { color: #0066cc; text-decoration: underline; }
    @media print {
      body { padding: 0; }
      @page { margin: 2cm; }
    }
  </style>
</head>
<body>
  <h1>${doc.title}</h1>
  <p class="meta">Criado em: ${new Date(doc.createdAt).toLocaleString('pt-BR')} | Atualizado em: ${new Date(doc.updatedAt).toLocaleString('pt-BR')}</p>
  <hr>
  ${doc.content}
</body>
</html>`;

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${doc.title}.html"`);
    res.send(html);
  },

  exportJson: (req: Request, res: Response) => {
    const doc = docs.find((d) => d.id === req.params.id);
    if (!doc) return res.status(404).json({ error: 'Documento não encontrado' });

    res.setHeader('Content-Disposition', `attachment; filename="${doc.title}.json"`);
    res.json(doc);
  },
};
