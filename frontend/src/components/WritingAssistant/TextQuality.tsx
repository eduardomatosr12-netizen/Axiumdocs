import { motion } from 'framer-motion';
import { useSpellcheckStore } from '../../store/spellcheckStore';
import { AlertCircle, CheckCircle2, AlertTriangle, Info } from 'lucide-react';

export function TextQuality() {
  const qualityScore = useSpellcheckStore((s) => s.qualityScore);
  const result = useSpellcheckStore((s) => s.result);

  if (!qualityScore || !result) return null;

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-500';
    if (score >= 60) return 'text-yellow-500';
    return 'text-red-500';
  };

  const getScoreBg = (score: number) => {
    if (score >= 80) return 'bg-green-500';
    if (score >= 60) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const getLabel = (score: number) => {
    if (score >= 90) return 'Excelente';
    if (score >= 80) return 'Muito bom';
    if (score >= 70) return 'Bom';
    if (score >= 60) return 'Regular';
    if (score >= 40) return 'Ruim';
    return 'Crítico';
  };

  const issues = result.misspellings.length + result.grammarIssues.length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-4"
    >
      {/* Overall score */}
      <div className="flex items-center gap-3 mb-4">
        <div className="relative w-14 h-14">
          <svg className="w-14 h-14 -rotate-90" viewBox="0 0 36 36">
            <circle cx="18" cy="18" r="15.5" fill="none" stroke="currentColor" strokeWidth="2"
              className="text-neutral-200 dark:text-neutral-800" />
            <circle cx="18" cy="18" r="15.5" fill="none" stroke="currentColor" strokeWidth="2"
              strokeDasharray={`${qualityScore.overall * 0.97} 100`}
              className={getScoreColor(qualityScore.overall)} />
          </svg>
          <span className={`absolute inset-0 flex items-center justify-center text-sm font-bold ${getScoreColor(qualityScore.overall)}`}>
            {qualityScore.overall}
          </span>
        </div>
        <div>
          <p className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
            {getLabel(qualityScore.overall)}
          </p>
          <p className="text-xs text-neutral-500">
            {issues === 0 ? 'Nenhum problema' : `${issues} ${issues === 1 ? 'problema' : 'problemas'} encontrados`}
          </p>
        </div>
      </div>

      {/* Detail scores */}
      <div className="space-y-2">
        <ScoreBar label="Ortografia" score={qualityScore.orthography} icon={AlertCircle} />
        <ScoreBar label="Gramática" score={qualityScore.grammar} icon={AlertTriangle} />
        <ScoreBar label="Clareza" score={qualityScore.clarity} icon={Info} />
        <ScoreBar label="Legibilidade" score={qualityScore.readability} icon={CheckCircle2} />
        <ScoreBar label="Repetições" score={qualityScore.repetition} icon={AlertCircle} />
        <ScoreBar label="Frases" score={qualityScore.sentenceLength} icon={Info} />
      </div>
    </motion.div>
  );
}

function ScoreBar({ label, score, icon: Icon }: { label: string; score: number; icon: React.ElementType }) {
  const getColor = (s: number) => {
    if (s >= 80) return 'bg-green-500';
    if (s >= 60) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  return (
    <div className="flex items-center gap-2">
      <Icon size={12} className="text-neutral-400 shrink-0" />
      <span className="text-xs text-neutral-600 dark:text-neutral-400 w-24 shrink-0">{label}</span>
      <div className="flex-1 h-1.5 bg-neutral-100 dark:bg-neutral-800 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${getColor(score)}`}
          style={{ width: `${score}%` }}
        />
      </div>
      <span className={`text-xs font-mono w-8 text-right ${getColor(score).replace('bg-', 'text-')}`}>
        {score}
      </span>
    </div>
  );
}
