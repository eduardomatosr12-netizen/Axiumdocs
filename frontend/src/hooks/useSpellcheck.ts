import { useEffect, useRef, useCallback } from 'react';
import { useEditor } from '@tiptap/react';
import { useSpellcheckStore } from '../store/spellcheckStore';
import { checkText, addToPersonalDictionary } from '../services/spellcheck/spellcheckService';
import { getLastSpellcheckResult } from '../components/Editor/SpellcheckPlugin';
import { useDebounce } from './useDebounce';

export function useSpellcheck(editor: ReturnType<typeof useEditor>) {
  const setResult = useSpellcheckStore((s) => s.setResult);
  const timerRef = useRef<ReturnType<typeof setTimeout>>();
  const lastContent = useRef('');

  const runCheck = useCallback(() => {
    if (!editor) return;
    const content = editor.getHTML();
    if (content === lastContent.current) return;
    lastContent.current = content;

    const result = checkText(content);
    setResult(result);
  }, [editor, setResult]);

  useEffect(() => {
    if (!editor) return;

    const handleUpdate = () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(runCheck, 500);
    };

    editor.on('update', handleUpdate);
    // Initial check
    runCheck();

    return () => {
      editor.off('update', handleUpdate);
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [editor, runCheck]);

  return {
    addToDictionary: (word: string) => {
      addToPersonalDictionary(word);
      runCheck();
    },
    refreshCheck: runCheck,
  };
}
