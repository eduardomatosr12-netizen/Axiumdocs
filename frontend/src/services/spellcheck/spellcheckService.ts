import { isWordInDictionary, getSuggestions, normalizeWord } from './portugueseDictionary';
import { checkGrammar, GrammarIssue } from './rules/grammarRules';
import { checkStyle, StyleSuggestion } from './rules/styleRules';
import { analyzeText, TextStats } from './textAnalysis';

export interface SpellCheckResult {
  misspellings: Misspelling[];
  grammarIssues: GrammarIssue[];
  styleSuggestions: StyleSuggestion[];
  stats: TextStats;
}

export interface Misspelling {
  start: number;
  end: number;
  word: string;
  suggestions: string[];
}

export interface PersonalDictionary {
  words: Set<string>;
}

let personalDictionary: PersonalDictionary = { words: new Set() };

export function addToPersonalDictionary(word: string) {
  personalDictionary.words.add(normalizeWord(word));
}

export function removeFromPersonalDictionary(word: string) {
  personalDictionary.words.delete(normalizeWord(word));
}

export function isInPersonalDictionary(word: string): boolean {
  return personalDictionary.words.has(normalizeWord(word));
}

export function getPersonalDictionary(): string[] {
  return [...personalDictionary.words];
}

export function clearPersonalDictionary() {
  personalDictionary.words.clear();
}

function stripHtmlForSpellcheck(html: string): { text: string; map: { htmlPos: number; textPos: number }[] } {
  const map: { htmlPos: number; textPos: number }[] = [];
  let text = '';
  let inTag = false;
  let inEntity = false;
  let entityBuf = '';

  for (let i = 0; i < html.length; i++) {
    const ch = html[i];

    if (inTag) {
      if (ch === '>') inTag = false;
      continue;
    }

    if (ch === '<') {
      inTag = true;
      continue;
    }

    if (ch === '&') {
      inEntity = true;
      entityBuf = '&';
      continue;
    }

    if (inEntity) {
      entityBuf += ch;
      if (ch === ';') {
        inEntity = false;
        if (entityBuf === '&nbsp;') text += ' ';
        continue;
      }
      continue;
    }

    map.push({ htmlPos: i, textPos: text.length });
    text += ch;
  }

  return { text, map };
}

export function checkText(html: string): SpellCheckResult {
  const { text, map } = stripHtmlForSpellcheck(html);
  const stats = analyzeText(html);
  const misspellings: Misspelling[] = [];
  const grammarIssues: GrammarIssue[] = checkGrammar(text);
  const styleSuggestions: StyleSuggestion[] = checkStyle(text);

  // Tokenize and check spelling
  const wordRegex = /[a-zA-Záéíóúâêîôûãõçàèìòùäëïöüñ]+/g;
  let wordMatch: RegExpExecArray | null;

  while ((wordMatch = wordRegex.exec(text)) !== null) {
    const word = wordMatch[0];
    const start = wordMatch.index;
    const end = start + word.length;

    if (word.length <= 1) continue;

    const normalized = normalizeWord(word);
    if (!normalized) continue;

    const inDict = isWordInDictionary(word);
    const inPersonal = isInPersonalDictionary(word);

    if (!inDict && !inPersonal && normalized.length > 1) {
      const suggestions = getSuggestions(word);
      // Only add if there are suggestions or it's clearly wrong
      if (suggestions.length > 0 || /[^a-záéíóúâêîôûãõçà]/i.test(word) === false) {
        misspellings.push({ start, end, word, suggestions });
      }
    }
  }

  // Map text positions back to HTML positions for grammar issues
  const mappedGrammarIssues = grammarIssues.map((issue) => {
    const startMap = map.find((m) => m.textPos === issue.start);
    const endMap = map.find((m) => m.textPos === issue.end);
    return {
      ...issue,
      start: startMap?.htmlPos ?? issue.start,
      end: endMap?.htmlPos ?? issue.end,
    };
  });

  // Map positions for misspellings
  const mappedMisspellings = misspellings.map((m) => {
    const startMap = map.find((mp) => mp.textPos === m.start);
    const endMap = map.find((mp) => mp.textPos === m.end);
    return {
      ...m,
      start: startMap?.htmlPos ?? m.start,
      end: endMap?.htmlPos ?? m.end,
    };
  });

  return {
    misspellings: mappedMisspellings,
    grammarIssues: mappedGrammarIssues,
    styleSuggestions,
    stats,
  };
}

export function replaceWordInHtml(html: string, start: number, end: number, newWord: string): string {
  return html.substring(0, start) + newWord + html.substring(end);
}
