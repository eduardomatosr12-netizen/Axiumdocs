export interface TextStats {
  words: number;
  chars: number;
  charsNoSpace: number;
  sentences: number;
  paragraphs: number;
  readingTime: string;
  speakingTime: string;
  avgWordLength: number;
  avgSentenceLength: number;
  longSentences: number;
  passiveVoice: number;
  readabilityIndex: number;
  repeatedWords: { word: string; count: number }[];
}

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

export function analyzeText(html: string): TextStats {
  const text = stripHtml(html);
  if (!text) {
    return {
      words: 0, chars: 0, charsNoSpace: 0, sentences: 0, paragraphs: 0,
      readingTime: '< 1 min', speakingTime: '< 1 min',
      avgWordLength: 0, avgSentenceLength: 0, longSentences: 0,
      passiveVoice: 0, readabilityIndex: 100, repeatedWords: [],
    };
  }

  const words = text.split(/\s+/).filter((w) => w.length > 0);
  const chars = text.length;
  const charsNoSpace = text.replace(/\s/g, '').length;

  const sentences = text.split(/[.!?]+/).filter((s) => s.trim().length > 0);
  const paragraphs = text.split(/\n\n+/).filter((p) => p.trim().length > 0);

  const totalWords = words.length;
  const totalSentences = sentences.length || 1;

  const avgWordLength = totalWords > 0
    ? Math.round((charsNoSpace / totalWords) * 10) / 10
    : 0;
  const avgSentenceLength = Math.round((totalWords / totalSentences) * 10) / 10;

  const longSentences = sentences.filter(
    (s) => s.split(/\s+/).filter(Boolean).length > 30
  ).length;

  const passiveVoice = countPassiveVoice(text);

  const readabilityIndex = calculateReadability(totalWords, totalSentences, charsNoSpace);

  const readingMinutes = Math.ceil(totalWords / 200);
  const readingTime = readingMinutes < 1 ? '< 1 min' : `${readingMinutes} min`;
  const speakingMinutes = Math.ceil(totalWords / 140);
  const speakingTime = speakingMinutes < 1 ? '< 1 min' : `${speakingMinutes} min`;

  const wordFreq = new Map<string, number>();
  for (const w of words) {
    const lower = w.toLowerCase().replace(/[^a-záéíóúâêîôûãõçà]/g, '');
    if (lower.length > 3) wordFreq.set(lower, (wordFreq.get(lower) || 0) + 1);
  }
  const repeatedWords = [...wordFreq.entries()]
    .filter(([, c]) => c > 3)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 10)
    .map(([word, count]) => ({ word, count }));

  return {
    words: totalWords,
    chars,
    charsNoSpace,
    sentences: sentences.length,
    paragraphs: paragraphs.length || 1,
    readingTime,
    speakingTime,
    avgWordLength,
    avgSentenceLength,
    longSentences,
    passiveVoice,
    readabilityIndex,
    repeatedWords,
  };
}

function countPassiveVoice(text: string): number {
  const passivePatterns = [
    /\bfoi\s+\w+[dr]\b/gi,
    /\bforam\s+\w+[dr]\b/gi,
    /\bé\s+\w+[dr]\b/gi,
    /\bsão\s+\w+[dr]\b/gi,
    /\bera\s+\w+[dr]\b/gi,
    /\beram\s+\w+[dr]\b/gi,
    /\bserá\s+\w+[dr]\b/gi,
    /\bserão\s+\w+[dr]\b/gi,
    /\bfor\s+\w+[dr]\b/gi,
    /\bseja\s+\w+[dr]\b/gi,
    /\bsejam\s+\w+[dr]\b/gi,
    /\bser\s+\w+[dr]\b/gi,
  ];
  return passivePatterns.reduce((sum, p) => {
    const matches = text.match(p);
    return sum + (matches ? matches.length : 0);
  }, 0);
}

function calculateReadability(words: number, sentences: number, chars: number): number {
  if (words === 0 || sentences === 0) return 100;
  const avgSentenceLen = words / sentences;
  const avgSyllablesPerWord = chars / words / 2.5;
  const score = 206.835 - (1.015 * avgSentenceLen) - (84.6 * avgSyllablesPerWord);
  return Math.max(0, Math.min(100, Math.round(score)));
}
