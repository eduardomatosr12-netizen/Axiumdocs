import { Router } from 'express';
import { documentController } from '../controllers/documentController';

export const documentRoutes = Router();

documentRoutes.get('/', documentController.getAll);
documentRoutes.get('/:id', documentController.getById);
documentRoutes.post('/', documentController.create);
documentRoutes.put('/:id', documentController.update);
documentRoutes.delete('/:id', documentController.delete);
documentRoutes.get('/:id/versions', documentController.getVersions);
documentRoutes.post('/:id/versions/:versionId/restore', documentController.restoreVersion);
