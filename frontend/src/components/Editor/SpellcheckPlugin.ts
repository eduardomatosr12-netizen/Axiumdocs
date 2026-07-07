import { Plugin, PluginKey } from '@tiptap/pm/state';
import { Decoration, DecorationSet } from '@tiptap/pm/view';
import { checkText, SpellCheckResult, Misspelling } from '../../services/spellcheck/spellcheckService';
import { GrammarIssue } from '../../services/spellcheck/rules/grammarRules';

export const spellcheckPluginKey = new PluginKey('spellcheck');

let lastResult: SpellCheckResult | null = null;
let lastDocContent = '';

export function getLastSpellcheckResult(): SpellCheckResult | null {
  return lastResult;
}

export function createSpellcheckPlugin() {
  return new Plugin({
    key: spellcheckPluginKey,
    state: {
      init() {
        return DecorationSet.empty;
      },
      apply(tr, oldState) {
        const doc = tr.doc;
        if (!doc) return oldState;

        const content = doc.textContent;

        if (content === lastDocContent) return oldState;

        lastDocContent = content;

        // Run spellcheck (debounced in the extension)
        if (content.length > 0) {
          const result = checkText(`<p>${content}</p>`);
          lastResult = result;

          const decorations: Decoration[] = [];

          // Misspellings - red wavy underline
          for (const m of result.misspellings) {
            decorations.push(
              Decoration.inline(m.start, m.end, {
                class: 'spellcheck-error',
                'data-spellcheck-error': m.word,
                'data-spellcheck-suggestions': m.suggestions.join(','),
              })
            );
          }

          // Grammar issues - blue wavy underline
          for (const g of result.grammarIssues) {
            if (g.severity === 'error') {
              decorations.push(
                Decoration.inline(g.start, g.end, {
                  class: 'spellcheck-grammar',
                  'data-grammar-message': g.message,
                  'data-grammar-suggestion': g.suggestion,
                })
              );
            }
          }

          // Style suggestions - green dotted underline
          for (const s of result.styleSuggestions) {
            decorations.push(
              Decoration.inline(s.start, Math.min(s.end, content.length), {
                class: 'spellcheck-style',
                'data-style-reason': s.reason,
                'data-style-suggestion': s.suggestion,
              })
            );
          }

          return DecorationSet.create(doc, decorations);
        }

        return DecorationSet.empty;
      },
    },
    props: {
      decorations(state) {
        return this.getState(state);
      },
    },
  });
}
