import { motion, AnimatePresence } from 'framer-motion';
import { useSpellcheckStore } from '../../store/spellcheckStore';
import { useDocumentStore } from '../../store/documentStore';
import { addToPersonalDictionary } from '../../services/spellcheck/spellcheckService';
import { X, Check, Volume2, BookOpen, AlertTriangle, Lightbulb, RefreshCw } from 'lucide-react';

export function WritingAssistant() {
  const result = useSpellcheckStore((s) => s.result);
  const suggestionsPanelOpen = useSpellcheckStore((s) => s.suggestionsPanelOpen);
  const toggleSuggestionsPanel = useSpellcheckStore((s) => s.toggleSuggestionsPanel);
  const selectedDoc = useDocumentStore((s) => s.getSelectedDocument());
  const updateDocument = useDocumentStore((s) => s.updateDocument);

  if (!suggestionsPanelOpen || !result) return null;

  const hasIssues = result.misspellings.length > 0 || result.grammarIssues.length > 0 || result.styleSuggestions.length > 0;

  const handleAddToDictionary = (word: string) => {
    addToPersonalDictionary(word);
  };

  const handleIgnoreAll = (word: string) => {
    addToPersonalDictionary(word);
  };

  return (
    <motion.div
      initial={{ width: 0, opacity: 0 }}
      animate={{ width: 300, opacity: 1 }}
      exit={{ width: 0, opacity: 0 }}
      className="border-l border-neutral-100 dark:border-neutral-900 bg-neutral-50/80 dark:bg-neutral-950/80 overflow-hidden"
    >
      <div className="w-[300px] h-full overflow-y-auto">
        <div className="flex items-center justify-between px-4 py-3 border-b border-neutral-100 dark:border-neutral-900">
          <div className="flex items-center gap-2">
            <Lightbulb size={14} className="text-amber-500" />
            <h3 className="text-sm font-semibold text-neutral-700 dark:text-neutral-300">Assistente</h3>
          </div>
          <button
            onClick={toggleSuggestionsPanel}
            className="p-1 rounded text-neutral-400 hover:text-neutral-600 hover:bg-neutral-100 dark:hover:bg-neutral-800"
          >
            <X size={14} />
          </button>
        </div>

        {!hasIssues ? (
          <div className="p-6 text-center">
            <Check size={32} className="mx-auto text-green-500 mb-2" />
            <p className="text-sm text-neutral-600 dark:text-neutral-400">Nenhum problema encontrado!</p>
            <p className="text-xs text-neutral-400 mt-1">O texto parece estar excelente.</p>
          </div>
        ) : (
          <div className="p-3 space-y-3">
            {/* Spelling errors */}
            {result.misspellings.length > 0 && (
              <div>
                <h4 className="flex items-center gap-1 text-xs font-medium text-red-500 mb-2">
                  <AlertTriangle size={12} />
                  Ortografia ({result.misspellings.length})
                </h4>
                <div className="space-y-1">
                  {result.misspellings.slice(0, 10).map((m, i) => (
                    <div key={i} className="suggestion-item">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium text-red-500 line-through">{m.word}</span>
                        <div className="flex gap-1">
                          <button
                            onClick={() => handleAddToDictionary(m.word)}
                            title="Adicionar ao dicionário"
                            className="p-1 rounded text-neutral-400 hover:text-neutral-600 hover:bg-neutral-100"
                          >
                            <BookOpen size={12} />
                          </button>
                        </div>
                      </div>
                      {m.suggestions.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {m.suggestions.slice(0, 3).map((s, j) => (
                            <button
                              key={j}
                              onClick={() => {
                                if (selectedDoc) {
                                  const newContent = result.misspellings.reduce(
                                    (html, miss) => html.replace(miss.word, s),
                                    selectedDoc.content
                                  );
                                  updateDocument(selectedDoc.id, { content: newContent });
                                }
                              }}
                              className="px-2 py-0.5 text-xs rounded-md bg-blue-50 dark:bg-blue-500/10
                                text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-500/20 transition-colors"
                            >
                              {s}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Grammar issues */}
            {result.grammarIssues.length > 0 && (
              <div>
                <h4 className="flex items-center gap-1 text-xs font-medium text-blue-500 mb-2">
                  <AlertTriangle size={12} />
                  Gramática ({result.grammarIssues.length})
                </h4>
                <div className="space-y-1">
                  {result.grammarIssues.slice(0, 10).map((g, i) => (
                    <div key={i} className="suggestion-item">
                      <p className="text-xs text-neutral-700 dark:text-neutral-300 mb-1">{g.message}</p>
                      <p className="text-[11px] text-neutral-500">{g.suggestion}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Style suggestions */}
            {result.styleSuggestions.length > 0 && (
              <div>
                <h4 className="flex items-center gap-1 text-xs font-medium text-green-500 mb-2">
                  <Lightbulb size={12} />
                  Sugestões de estilo ({result.styleSuggestions.length})
                </h4>
                <div className="space-y-1">
                  {result.styleSuggestions.slice(0, 10).map((s, i) => (
                    <div key={i} className="suggestion-item">
                      <p className="text-xs text-neutral-700 dark:text-neutral-300 mb-1">{s.suggestion}</p>
                      <p className="text-[11px] text-neutral-500">{s.reason}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Stats summary */}
            <div className="pt-2 border-t border-neutral-100 dark:border-neutral-800">
              <p className="text-[11px] text-neutral-400">
                {result.stats.words} palavras · {result.stats.sentences} frases · {result.stats.paragraphs} parágrafos
              </p>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}
