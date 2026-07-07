import { Router } from 'express';
import { exportController } from '../controllers/exportController';

export const exportRoutes = Router();

exportRoutes.get('/:id/pdf', exportController.exportPdf);
exportRoutes.get('/:id/docx', exportController.exportDocx);
exportRoutes.get('/:id/txt', exportController.exportTxt);
exportRoutes.get('/:id/markdown', exportController.exportMarkdown);
exportRoutes.get('/:id/html', exportController.exportHtml);
exportRoutes.get('/:id/json', exportController.exportJson);
