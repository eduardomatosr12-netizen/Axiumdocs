import { useEffect, useRef } from 'react';
import { useDocumentStore } from '../store/documentStore';

export function useAutoSave(interval = 3000) {
  const timerRef = useRef<ReturnType<typeof setInterval>>();
  const lastContent = useRef<string>('');
  const selectedDocId = useDocumentStore((s) => s.selectedDocId);
  const doc = useDocumentStore((s) => s.documents.find((d) => d.id === s.selectedDocId));
  const updateDocument = useDocumentStore((s) => s.updateDocument);
  const addVersion = useDocumentStore((s) => s.addVersion);

  useEffect(() => {
    if (!doc) return;

    timerRef.current = setInterval(() => {
      if (doc.content !== lastContent.current && lastContent.current !== '') {
        updateDocument(doc.id, { content: doc.content });
        addVersion(doc.id, doc.content, doc.title);
      }
      lastContent.current = doc.content;
    }, interval);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [doc?.id, interval]);

  useEffect(() => {
    if (doc) lastContent.current = doc.content;
  }, [doc?.id]);

  return { saveNow: () => { if (doc) updateDocument(doc.id, { content: doc.content }); } };
}
