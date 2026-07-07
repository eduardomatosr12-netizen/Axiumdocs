import { TextStats } from './textAnalysis';

export interface QualityScore {
  overall: number;
  orthography: number;
  grammar: number;
  clarity: number;
  readability: number;
  repetition: number;
  sentenceLength: number;
  passiveVoice: number;
  punctuation: number;
}

export function calculateQualityScore(
  stats: TextStats,
  spellingErrors: number,
  grammarErrors: number,
  styleIssues: number
): QualityScore {
  const totalWords = stats.words || 1;

  // Orthography score (based on errors per word)
  const orthography = Math.max(0, 100 - (spellingErrors / totalWords) * 500);

  // Grammar score
  const grammar = Math.max(0, 100 - (grammarErrors / totalWords) * 400);

  // Clarity (based on long sentences and repeated words)
  const longSentencePenalty = (stats.longSentences / (stats.sentences || 1)) * 30;
  const clarity = Math.max(0, 100 - longSentencePenalty - styleIssues * 2);

  // Readability (using Flesch-like score)
  const readability = stats.readabilityIndex;

  // Repetition score
  const repetitionCount = stats.repeatedWords.reduce((sum, r) => sum + r.count, 0);
  const repetition = Math.max(0, 100 - (repetitionCount / totalWords) * 300);

  // Sentence length score
  const idealSentenceLength = 20;
  const sentenceDeviation = Math.abs(stats.avgSentenceLength - idealSentenceLength);
  const sentenceLengthScore = Math.max(0, 100 - sentenceDeviation * 3);

  // Passive voice score
  const passivePenalty = (stats.passiveVoice / totalWords) * 500;
  const passiveVoice = Math.max(0, 100 - passivePenalty);

  // Punctuation score (inferred from sentence structure)
  const punctuation = Math.max(0, Math.min(100, stats.sentences > 0 ? 85 : 100));

  // Overall weighted score
  const overall = Math.round(
    orthography * 0.20 +
    grammar * 0.20 +
    clarity * 0.15 +
    readability * 0.10 +
    repetition * 0.10 +
    sentenceLengthScore * 0.10 +
    passiveVoice * 0.10 +
    punctuation * 0.05
  );

  return {
    overall: Math.max(0, Math.min(100, overall)),
    orthography: Math.round(orthography),
    grammar: Math.round(grammar),
    clarity: Math.round(clarity),
    readability: Math.round(readability),
    repetition: Math.round(repetition),
    sentenceLength: Math.round(sentenceLengthScore),
    passiveVoice: Math.round(passiveVoice),
    punctuation: Math.round(punctuation),
  };
}
