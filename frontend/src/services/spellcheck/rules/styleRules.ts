export interface StyleSuggestion {
  start: number;
  end: number;
  original: string;
  suggestion: string;
  reason: string;
  category: 'clarity' | 'fluency' | 'simplicity' | 'repetition' | 'vocabulary' | 'passive' | 'puntuation';
}

export function checkStyle(text: string): StyleSuggestion[] {
  const suggestions: StyleSuggestion[] = [];

  // Detect passive voice
  const passivePatterns = [
    /\bfoi\s+(\w+[dr])\b/gi,
    /\bforam\s+(\w+[dr])\b/gi,
    /\bé\s+(\w+[dr])\b/gi,
    /\bsão\s+(\w+[dr])\b/gi,
  ];

  for (const pattern of passivePatterns) {
    let match: RegExpExecArray | null;
    while ((match = pattern.exec(text)) !== null) {
      suggestions.push({
        start: match.index,
        end: match.index + match[0].length,
        original: match[0],
        suggestion: `Considere usar voz ativa: "${match[0]}"`,
        reason: 'Voz passiva pode tornar o texto menos direto',
        category: 'passive',
      });
    }
  }

  // Detect repeated words
  const repeatedPattern = /\b(\w{4,})\s+\1\b/gi;
  let match: RegExpExecArray | null;
  while ((match = repeatedPattern.exec(text)) !== null) {
    suggestions.push({
      start: match.index,
      end: match.index + match[0].length,
      original: match[0],
      suggestion: `Remova a repetição de "${match[1]}"`,
      reason: 'Repetição excessiva de palavras',
      category: 'repetition',
    });
  }

  // Detect very long sentences (over 30 words)
  const sentences = text.split(/[.!?]+/);
  let charPos = 0;
  for (const sentence of sentences) {
    const words = sentence.trim().split(/\s+/).filter(Boolean);
    if (words.length > 30) {
      suggestions.push({
        start: charPos,
        end: charPos + sentence.length,
        original: sentence.trim().substring(0, 60) + '...',
        suggestion: 'Considere dividir esta frase em duas ou mais frases mais curtas',
        reason: 'Frases muito longas prejudicam a legibilidade',
        category: 'clarity',
      });
    }
    charPos += sentence.length + 1;
  }

  return suggestions;
}
