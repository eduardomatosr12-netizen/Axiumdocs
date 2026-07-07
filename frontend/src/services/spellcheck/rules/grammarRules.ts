export interface GrammarIssue {
  start: number;
  end: number;
  message: string;
  suggestion: string;
  type: 'grammar' | 'orthography' | 'style';
  severity: 'error' | 'warning' | 'info';
}

export interface GrammarRule {
  id: string;
  name: string;
  message: string;
  suggestion: string;
  type: 'grammar' | 'orthography' | 'style';
  severity: 'error' | 'warning' | 'info';
  pattern: RegExp;
  replacement: (match: string) => string;
}

export const GRAMMAR_RULES: GrammarRule[] = [
  // Crase usage
  {
    id: 'crase-1',
    name: 'Uso de crase antes de palavra masculina',
    message: 'Não se usa crase antes de palavras masculinas.',
    suggestion: 'Remova o acento grave.',
    type: 'grammar',
    severity: 'error',
    pattern: /à\s+(o|os|aquele|aqueles|isso|tudo|quem|nenhum|cada|qualquer|vossa)\b/gi,
    replacement: (match) => match.replace(/à/gi, 'a'),
  },
  {
    id: 'crase-2',
    name: 'Crase antes de verbo',
    message: 'Não se usa crase antes de verbos.',
    suggestion: 'Remova o acento grave.',
    type: 'grammar',
    severity: 'error',
    pattern: /à\s+(\w+[r])\b/gi,
    replacement: (match) => match.replace(/à/gi, 'a'),
  },
  // Common Portuguese errors
  {
    id: 'mal-mau',
    name: 'Confusão entre "mal" e "mau"',
    message: '"Mal" opõe-se a "bem"; "mau" opõe-se a "bom".',
    suggestion: 'Verifique se deveria usar "mal" (oposto de bem) ou "mau" (oposto de bom).',
    type: 'grammar',
    severity: 'error',
    pattern: /\b(mau)\s+(humor|humorado|estar|dormir|entendido|educado)\b/gi,
    replacement: (match) => match.replace(/\bmau\b/i, 'mal'),
  },
  {
    id: 'mais-mas',
    name: 'Confusão entre "mas" e "mais"',
    message: '"Mas" indica oposição; "mais" indica quantidade.',
    suggestion: 'Se for oposição, use "mas". Se for quantidade, use "mais".',
    type: 'grammar',
    severity: 'error',
    pattern: /\b(mais)\s+(ele|ela|eles|elas|você|nós|eu|tu)\s+(não|nunca|jamais)\b/gi,
    replacement: () => 'mas',
  },
  {
    id: 'aonde-onde',
    name: 'Confusão entre "aonde" e "onde"',
    message: '"Aonde" indica movimento; "onde" indica lugar fixo.',
    suggestion: 'Use "aonde" com verbos de movimento (ir, chegar) e "onde" com verbos de estado (estar, ficar).',
    type: 'grammar',
    severity: 'warning',
    pattern: /\b(aonde)\s+(está|estão|fica|ficam|mora|moram)\b/gi,
    replacement: (match) => match.replace(/\baonde\b/i, 'onde'),
  },
  {
    id: 'ha-a',
    name: 'Confusão entre "há" e "a"',
    message: '"Há" indica tempo passado; "a" indica distância ou tempo futuro.',
    suggestion: 'Para tempo passado, use "há". Para distância ou futuro, use "a".',
    type: 'grammar',
    severity: 'error',
    pattern: /\b(há)\s+(dois|três|quatro|cinco|seis|sete|oito|nove|dez)\s+(anos|meses|semanas|dias)\s+(atrás|depois)\b/gi,
    replacement: (match) => match,
  },
  {
    id: 'porque-por-que',
    name: 'Confusão entre "porque" e "por que"',
    message: '"Porque" é usado em respostas; "por que" em perguntas.',
    suggestion: 'Use "porque" (junto) para respostas e "por que" (separado) para perguntas.',
    type: 'grammar',
    severity: 'error',
    pattern: /\b(porque)\s+(ele|ela|eles|elas|você|nós|eu)\s+(não|nunca|jamais)\s+[^?]*\?/gi,
    replacement: (match) => match.replace(/\bporque\b/i, 'por que'),
  },
  {
    id: 'senão-se-não',
    name: 'Confusão entre "senão" e "se não"',
    message: '"Senão" significa "caso contrário"; "se não" é condição + negação.',
    suggestion: 'Verifique o contexto: "senão" (do contrário) ou "se não" (condição negativa).',
    type: 'grammar',
    severity: 'warning',
    pattern: /\b(se\s+não)\s+(fosse|fossem|tivesse|tivessem|pudesse)\b/gi,
    replacement: (match) => match,
  },
  {
    id: 'afim-a-fim',
    name: 'Confusão entre "afim" e "a fim"',
    message: '"Afim" indica semelhança; "a fim" indica finalidade ou desejo.',
    suggestion: 'Use "a fim de" para indicar objetivo.',
    type: 'grammar',
    severity: 'warning',
    pattern: /\b(afim)\s+de\b/gi,
    replacement: (match) => match.replace(/\bafim\b/i, 'a fim'),
  },
  {
    id: 'viagem-viajem',
    name: 'Confusão entre "viagem" e "viajem"',
    message: '"Viagem" é substantivo; "viajem" é verbo no subjuntivo.',
    suggestion: 'Use "viagem" (substantivo) ou "viajem" (verbo).',
    type: 'grammar',
    severity: 'error',
    pattern: /\b(viagem)\s+(hoje|amanhã|sempre|nunca|cedo|tarde)\b/gi,
    replacement: (match) => match,
  },
  // Parallel structure
  {
    id: 'paralelismo-1',
    name: 'Paralelismo quebrado',
    message: 'Mantenha paralelismo na estrutura da frase.',
    suggestion: 'Use a mesma forma verbal ou nominal.',
    type: 'style',
    severity: 'info',
    pattern: /\b(para\s+\w+[r]\s+e\s+\w+[d][oa])\b/gi,
    replacement: (match) => match,
  },
  // Long sentences (detected separately)
  {
    id: 'concordancia-1',
    name: 'Possível erro de concordância verbal',
    message: 'Verifique a concordância entre sujeito e verbo.',
    suggestion: 'O verbo deve concordar com o sujeito em número e pessoa.',
    type: 'grammar',
    severity: 'warning',
    pattern: /\b(nós|a\s+gente|vocês|eles|elas)\s+\w+[oa]\b/gi,
    replacement: (match) => match,
  },
];

export function checkGrammar(text: string): GrammarIssue[] {
  const issues: GrammarIssue[] = [];

  for (const rule of GRAMMAR_RULES) {
    let match: RegExpExecArray | null;
    const regex = new RegExp(rule.pattern.source, rule.pattern.flags);
    while ((match = regex.exec(text)) !== null) {
      issues.push({
        start: match.index,
        end: match.index + match[0].length,
        message: rule.message,
        suggestion: rule.suggestion,
        type: rule.type,
        severity: rule.severity,
      });
    }
  }

  return issues;
}
