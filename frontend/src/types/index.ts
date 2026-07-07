export interface Document {
  id: string;
  title: string;
  content: string;
  categoryId: string | null;
  tags: string[];
  favorite: boolean;
  archived: boolean;
  trashed: boolean;
  icon: string;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  folderId: string | null;
  currentVersionId: string | null;
}

export interface DocumentVersion {
  id: string;
  documentId: string;
  content: string;
  title: string;
  createdAt: string;
  createdBy: string;
  description: string;
}

export interface Category {
  id: string;
  name: string;
  color: string;
  icon: string;
}

export interface Folder {
  id: string;
  name: string;
  parentId: string | null;
  icon: string;
  createdAt: string;
}

export interface Attachment {
  id: string;
  documentId: string;
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  url: string;
  createdAt: string;
}

export type ExportFormat = 'pdf' | 'docx' | 'txt' | 'markdown' | 'html' | 'json';

export type TextAlign = 'left' | 'center' | 'right' | 'justify';

export interface EditorState {
  isBold: boolean;
  isItalic: boolean;
  isUnderline: boolean;
  isStrike: boolean;
  heading: number | null;
  isBulletList: boolean;
  isOrderedList: boolean;
  isTaskList: boolean;
  isBlockquote: boolean;
  isCode: boolean;
  textAlign: TextAlign;
}

export interface SearchResult {
  document: Document;
  matches: string[];
}

export interface AppSettings {
  darkMode: boolean;
  focusMode: boolean;
  fullScreen: boolean;
  sidebarWidth: number;
  propertiesPanelOpen: boolean;
  fontSize: number;
  fontFamily: string;
}

export interface ImportResult {
  success: boolean;
  documentId?: string;
  error?: string;
}
