import {
  Document, Packer, Paragraph, TextRun, HeadingLevel,
  AlignmentType, Table, TableRow, TableCell, WidthType,
  Header, Footer, PageNumber, ImageRun,
} from 'docx';

interface DocxOptions {
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

function parseHtmlToDocx(html: string): (Paragraph | Table)[] {
  const elements: (Paragraph | Table)[] = [];

  // Extract image data URLs and replace with placeholders
  const imageMap = new Map<string, string>();
  let imgIndex = 0;
  const processedHtml = html.replace(/<img[^>]+src="([^"]+)"[^>]*>/gi, (_match, src) => {
    const key = `__IMG_${imgIndex}__`;
    imgIndex++;
    if (src.startsWith('data:image')) {
      imageMap.set(key, src);
    }
    return `<p>${key}</p>`;
  });

  // Parse block-level elements
  const blockRegex = /<(h[1-6]|p|blockquote|pre|ul|ol|li|hr|table[^>]*>.*?<\/table>)[^>]*>.*?<\/\1>/gis;
  const blocks = processedHtml.match(blockRegex) || [processedHtml];

  for (const block of blocks) {
    // Headings
    const headingMatch = block.match(/<h([1-6])[^>]*>(.*?)<\/h\1>/is);
    if (headingMatch) {
      const level = parseInt(headingMatch[1]) as 1 | 2 | 3 | 4 | 5 | 6;
      const text = headingMatch[2].replace(/<[^>]*>/g, '');
      const headingLevels = [
        HeadingLevel.HEADING_1, HeadingLevel.HEADING_2, HeadingLevel.HEADING_3,
        HeadingLevel.HEADING_4, HeadingLevel.HEADING_5, HeadingLevel.HEADING_6,
      ];
      elements.push(
        new Paragraph({
          text,
          heading: headingLevels[level - 1],
          spacing: { before: 240, after: 120 },
        })
      );
      continue;
    }

    // Blockquote
    const quoteMatch = block.match(/<blockquote[^>]*>(.*?)<\/blockquote>/is);
    if (quoteMatch) {
      const text = quoteMatch[1].replace(/<[^>]*>/g, '');
      elements.push(
        new Paragraph({
          children: [new TextRun({ text, italics: true, color: '666666' })],
          indent: { left: 720 },
          spacing: { before: 120, after: 120 },
        })
      );
      continue;
    }

    // Code block
    const codeMatch = block.match(/<pre[^>]*>(.*?)<\/pre>/is);
    if (codeMatch) {
      const text = codeMatch[1].replace(/<[^>]*>/g, '');
      elements.push(
        new Paragraph({
          children: [new TextRun({ text, font: 'Courier New', size: 18 })],
          spacing: { before: 120, after: 120 },
          indent: { left: 360 },
        })
      );
      continue;
    }

    // List items
    const liMatch = block.match(/<li[^>]*>(.*?)<\/li>/is);
    if (liMatch) {
      const text = liMatch[1].replace(/<[^>]*>/g, '');
      elements.push(
        new Paragraph({
          text: `• ${text}`,
          spacing: { before: 60, after: 60 },
          indent: { left: 360 },
        })
      );
      continue;
    }

    // HR
    if (block.match(/<hr[^>]*>/i)) {
      elements.push(
        new Paragraph({
          thematicBreak: true,
          spacing: { before: 200, after: 200 },
        })
      );
      continue;
    }

    // Table
    const tableMatch = block.match(/<table[^>]*>(.*?)<\/table>/is);
    if (tableMatch) {
      try {
        const rows = tableMatch[1].match(/<tr[^>]*>(.*?)<\/tr>/gis) || [];
        const tableRows: TableRow[] = rows.map((rowHtml: string) => {
          const cells = rowHtml.match(/<t[dh][^>]*>(.*?)<\/t[dh]>/gi) || [];
          return new TableRow({
            children: cells.map((cellHtml: string) => {
              const text = cellHtml.replace(/<[^>]*>/g, '');
              const isHeader = /<th/i.test(cellHtml);
              return new TableCell({
                children: [new Paragraph({ text, bold: isHeader })],
                width: { size: 100 / cells.length, type: WidthType.PERCENTAGE },
              });
            }),
          });
        });
        elements.push(new Table({ rows: tableRows }));
      } catch {
        // Skip invalid tables
      }
      continue;
    }

    // Regular paragraph
    const text = block.replace(/<[^>]*>/g, '').trim();
    if (text) {
      // Check for images
      if (text.includes('__IMG_')) {
        for (const [key, dataUrl] of imageMap) {
          if (text.includes(key)) {
            const imgData = Buffer.from(dataUrl.split(',')[1], 'base64');
            elements.push(
              new Paragraph({
                children: [
                  new ImageRun({
                    data: imgData,
                    transformation: { width: 400, height: 300 },
                    type: 'png',
                  }),
                ],
                alignment: AlignmentType.CENTER,
                spacing: { before: 120, after: 120 },
              })
            );
          }
        }
      } else {
        elements.push(
          new Paragraph({
            children: [new TextRun({ text, size: 22 })],
            spacing: { before: 60, after: 60 },
            alignment: AlignmentType.JUSTIFIED,
          })
        );
      }
    }
  }

  return elements;
}

export async function generateDocx(options: DocxOptions): Promise<Buffer> {
  const contentElements = parseHtmlToDocx(options.content);

  const doc = new Document({
    title: options.title,
    creator: 'Axium Docs',
    description: `Documento gerado pelo Axium Docs`,
    styles: {
      default: {
        document: {
          run: { font: 'Calibri', size: 22 },
        },
      },
    },
    sections: [
      {
        properties: {
          page: {
            margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 },
          },
        },
        headers: {
          default: new Header({
            children: [
              new Paragraph({
                children: [new TextRun({ text: 'Axium Docs', size: 16, color: '999999' })],
                alignment: AlignmentType.RIGHT,
              }),
            ],
          }),
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                children: [
                  new TextRun({ text: 'Página ', size: 16, color: '999999' }),
                  new TextRun({ children: [PageNumber.CURRENT], size: 16, color: '999999' }),
                  new TextRun({ text: ' de ', size: 16, color: '999999' }),
                  new TextRun({ children: [PageNumber.TOTAL_PAGES], size: 16, color: '999999' }),
                ],
                alignment: AlignmentType.CENTER,
              }),
            ],
          }),
        },
        children: [
          new Paragraph({
            children: [new TextRun({ text: options.title, size: 48, bold: true })],
            spacing: { after: 200 },
          }),
          new Paragraph({
            children: [new TextRun({ text: `Criado em: ${new Date(options.createdAt).toLocaleString('pt-BR')}  |  Atualizado em: ${new Date(options.updatedAt).toLocaleString('pt-BR')}`, size: 16, color: '999999' })],
            spacing: { after: 400 },
          }),
          ...contentElements,
        ],
      },
    ],
  });

  return await Packer.toBuffer(doc);
}
