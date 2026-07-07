import PDFDocument from 'pdfkit';

interface PdfOptions {
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  author?: string;
}

function stripHtml(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n\n')
    .replace(/<\/h[1-6]>/gi, '\n\n')
    .replace(/<\/li>/gi, '\n')
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function extractTextContent(html: string): string {
  return stripHtml(html);
}

export function generatePdf(options: PdfOptions): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: 'A4',
        margins: { top: 60, bottom: 60, left: 70, right: 70 },
        info: {
          Title: options.title,
          Author: options.author || 'Axium Docs',
          Creator: 'Axium Docs',
          Producer: 'Axium Docs PDF Engine',
        },
      });

      const chunks: Buffer[] = [];
      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      // Font configuration - use built-in Helvetica if Inter font not available
      let font = 'Helvetica';
      let fontBold = 'Helvetica-Bold';
      let fontItalic = 'Helvetica-Oblique';
      try {
        doc.registerFont('Inter', 'fonts/Inter.ttf');
        doc.registerFont('Inter-Bold', 'fonts/Inter-Bold.ttf');
        doc.registerFont('Inter-Italic', 'fonts/Inter-Italic.ttf');
        font = 'Inter';
        fontBold = 'Inter-Bold';
        fontItalic = 'Inter-Italic';
      } catch {} // Fallback to Helvetica

      // Header
      doc.fontSize(10).font(font).fillColor('#666666');
      doc.text('Axium Docs', 70, 30, { align: 'left' });
      doc.text(`Gerado em ${new Date().toLocaleString('pt-BR')}`, { align: 'right' });
      doc.moveDown(0.5);

      // Title
      doc.fontSize(26).font(fontBold).fillColor('#1a1a1a');
      doc.text(options.title, { align: 'left' });
      doc.moveDown(0.3);

      // Meta info
      doc.fontSize(8).font(font).fillColor('#999999');
      doc.text(`Criado em: ${new Date(options.createdAt).toLocaleString('pt-BR')}  |  Atualizado em: ${new Date(options.updatedAt).toLocaleString('pt-BR')}`);
      doc.moveDown(0.5);

      // Separator line
      doc.moveTo(70, doc.y).lineTo(525, doc.y).strokeColor('#e0e0e0').stroke();
      doc.moveDown(1);

      // Content
      const text = extractTextContent(options.content);
      doc.fontSize(11).font(font).fillColor('#333333');

      const lines = text.split('\n');
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed) {
          doc.moveDown(0.5);
          continue;
        }

        // Simple heading detection based on context
        if (trimmed.length < 100 && !trimmed.endsWith('.') && !trimmed.endsWith('!') && !trimmed.endsWith('?')) {
          doc.font(fontBold).fontSize(13).fillColor('#1a1a1a');
        } else {
          doc.font(font).fontSize(11).fillColor('#333333');
        }

        doc.text(trimmed, {
          align: 'justify',
          lineGap: 4,
        });
      }

      // Footer with page numbers
      const totalPages = doc.bufferedPageRange().count;
      for (let i = 0; i < totalPages; i++) {
        doc.switchToPage(i);
        doc.fontSize(8).font(font).fillColor('#999999');
        doc.text(
          `Página ${i + 1} de ${totalPages}`,
          70,
          doc.page.height - 40,
          { align: 'center', width: doc.page.width - 140 }
        );
      }

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
}
