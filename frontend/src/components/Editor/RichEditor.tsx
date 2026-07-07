import { useCallback, useEffect, useRef } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import { EditorToolbar } from './EditorToolbar';
import { getExtensions } from './EditorExtensions';
import { useDocumentStore } from '../../store/documentStore';
import { useUIStore } from '../../store/uiStore';
import { useAutoSave } from '../../hooks/useAutoSave';
import { useSpellcheck } from '../../hooks/useSpellcheck';
import { motion } from 'framer-motion';

export function RichEditor() {
  const selectedDoc = useDocumentStore((s) => s.getSelectedDocument());
  const updateDocument = useDocumentStore((s) => s.updateDocument);
  const addVersion = useDocumentStore((s) => s.addVersion);
  const settings = useUIStore((s) => s.settings);
  const editorRef = useRef<HTMLDivElement>(null);

  const editor = useEditor({
    extensions: getExtensions(),
    content: selectedDoc?.content || '<p></p>',
    editorProps: {
      attributes: {},
    },
    onUpdate: ({ editor: ed }) => {
      if (selectedDoc) {
        updateDocument(selectedDoc.id, { content: ed.getHTML() });
      }
    },
  });

  useAutoSave();
  useSpellcheck(editor);

  useEffect(() => {
    if (editor && selectedDoc) {
      const currentContent = editor.getHTML();
      if (currentContent !== selectedDoc.content) {
        editor.commands.setContent(selectedDoc.content);
      }
    }
  }, [selectedDoc?.id]);

  useEffect(() => {
    if (editor && settings.fontSize) {
      editor.view.dom.style.fontSize = `${settings.fontSize}px`;
    }
  }, [settings.fontSize, editor]);

  useEffect(() => {
    if (editor && settings.fontFamily) {
      editor.view.dom.style.fontFamily = settings.fontFamily;
    }
  }, [settings.fontFamily, editor]);

  useEffect(() => {
    if (!editor) return;
    const dom = editor.view.dom;

    const base = ['prose', 'prose-neutral', 'dark:prose-invert', 'max-w-none', 'focus:outline-none', 'min-h-[60vh]', 'px-8', 'py-6'];
    const focus = ['mx-auto', 'max-w-3xl'];

    base.forEach((c) => dom.classList.add(c));

    if (settings.focusMode) {
      focus.forEach((c) => dom.classList.add(c));
    } else {
      focus.forEach((c) => dom.classList.remove(c));
    }
  }, [settings.focusMode, editor]);

  const handleTitleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (selectedDoc) {
      updateDocument(selectedDoc.id, { title: e.target.value });
    }
  }, [selectedDoc, updateDocument]);

  if (!selectedDoc) {
    return (
      <div className="flex-1 flex items-center justify-center bg-white dark:bg-neutral-950">
        <div className="text-center">
          <div className="text-6xl mb-4">📝</div>
          <h2 className="text-xl font-medium text-neutral-500 dark:text-neutral-400">
            Selecione ou crie uma nota
          </h2>
          <p className="text-neutral-400 dark:text-neutral-500 mt-1">
            Use Ctrl+N para criar uma nova nota
          </p>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex-1 flex flex-col bg-white dark:bg-neutral-950 overflow-hidden"
    >
      <EditorToolbar editor={editor} />
      <div className="flex-1 overflow-y-auto" onClick={() => editor?.commands.focus()}>
        <div className="max-w-4xl mx-auto">
          <input
            value={selectedDoc.title}
            onChange={handleTitleChange}
            placeholder="Título"
            className="w-full px-8 pt-8 pb-2 text-3xl font-bold bg-transparent border-none outline-none
              text-neutral-900 dark:text-neutral-100 placeholder-neutral-300 dark:placeholder-neutral-700"
          />
          <div ref={editorRef}>
            <EditorContent editor={editor} />
          </div>
        </div>
      </div>
    </motion.div>
  );
}
