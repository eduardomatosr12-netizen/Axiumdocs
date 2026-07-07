import { api } from '../utils/api';
import { Document, DocumentVersion } from '../types';

export const documentService = {
  getAll: () => api.get<Document[]>('/documents'),
  getById: (id: string) => api.get<Document>(`/documents/${id}`),
  create: (data: Partial<Document>) => api.post<Document>('/documents', data),
  update: (id: string, data: Partial<Document>) => api.put<Document>(`/documents/${id}`, data),
  delete: (id: string) => api.delete<void>(`/documents/${id}`),
  getVersions: (id: string) => api.get<DocumentVersion[]>(`/documents/${id}/versions`),
  restoreVersion: (docId: string, versionId: string) =>
    api.post<void>(`/documents/${docId}/versions/${versionId}/restore`, {}),
};
