import { Extension } from '@tiptap/core';
import { createSpellcheckPlugin } from './SpellcheckPlugin';

export const SpellcheckExtension = Extension.create({
  name: 'spellcheck',

  addProseMirrorPlugins() {
    return [createSpellcheckPlugin()];
  },
});
