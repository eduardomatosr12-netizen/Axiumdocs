import { create } from 'zustand';
import { SpellCheckResult } from '../services/spellcheck/spellcheckService';
import { QualityScore, calculateQualityScore } from '../services/spellcheck/qualityScorer';

interface SpellcheckState {
  result: SpellCheckResult | null;
  qualityScore: QualityScore | null;
  suggestionsPanelOpen: boolean;
  pendingReplacements: Map<string, string>;

  setResult: (result: SpellCheckResult | null) => void;
  setSuggestionsPanelOpen: (open: boolean) => void;
  addReplacement: (word: string, replacement: string) => void;
  clearReplacements: () => void;
  toggleSuggestionsPanel: () => void;
}

export const useSpellcheckStore = create<SpellcheckState>((set, get) => ({
  result: null,
  qualityScore: null,
  suggestionsPanelOpen: false,
  pendingReplacements: new Map(),

  setResult: (result) => {
    if (!result) {
      set({ result: null, qualityScore: null });
      return;
    }
    const qualityScore = calculateQualityScore(
      result.stats,
      result.misspellings.length,
      result.grammarIssues.length,
      result.styleSuggestions.length
    );
    set({ result, qualityScore });
  },

  setSuggestionsPanelOpen: (open) => set({ suggestionsPanelOpen: open }),

  addReplacement: (word, replacement) => {
    const map = new Map(get().pendingReplacements);
    map.set(word, replacement);
    set({ pendingReplacements: map });
  },

  clearReplacements: () => set({ pendingReplacements: new Map() }),
  toggleSuggestionsPanel: () => set((s) => ({ suggestionsPanelOpen: !s.suggestionsPanelOpen })),
}));
