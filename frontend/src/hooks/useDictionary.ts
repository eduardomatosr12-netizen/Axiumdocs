import { useState, useCallback } from 'react';
import {
  addToPersonalDictionary,
  removeFromPersonalDictionary,
  getPersonalDictionary,
  isInPersonalDictionary,
} from '../services/spellcheck/spellcheckService';

export function useDictionary() {
  const [dict, setDict] = useState<string[]>(getPersonalDictionary());

  const add = useCallback((word: string) => {
    addToPersonalDictionary(word);
    setDict(getPersonalDictionary());
  }, []);

  const remove = useCallback((word: string) => {
    removeFromPersonalDictionary(word);
    setDict(getPersonalDictionary());
  }, []);

  const check = useCallback((word: string) => isInPersonalDictionary(word), []);

  return { dictionary: dict, addToDictionary: add, removeFromDictionary: remove, isInDictionary: check };
}
