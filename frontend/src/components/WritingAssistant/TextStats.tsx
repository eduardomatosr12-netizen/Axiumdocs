import { motion } from 'framer-motion';
import { useSpellcheckStore } from '../../store/spellcheckStore';
import { Type, AlignLeft, MessageSquare, BookOpen, Clock, Mic, BarChart3 } from 'lucide-react';

export function TextStats() {
  const result = useSpellcheckStore((s) => s.result);

  if (!result?.stats) return null;

  const { stats } = result;

  const items = [
    { icon: Type, label: 'Palavras', value: stats.words.toLocaleString('pt-BR') },
    { icon: AlignLeft, label: 'Caracteres', value: stats.chars.toLocaleString('pt-BR') },
    { icon: MessageSquare, label: 'Frases', value: stats.sentences.toLocaleString('pt-BR') },
    { icon: BookOpen, label: 'Parágrafos', value: stats.paragraphs.toLocaleString('pt-BR') },
    { icon: Clock, label: 'Leitura', value: stats.readingTime },
    { icon: Mic, label: 'Apresentação', value: stats.speakingTime },
    { icon: BarChart3, label: 'Legibilidade', value: `${stats.readabilityIndex}` },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="p-4 space-y-2"
    >
      <h4 className="text-xs font-medium text-neutral-500 mb-2">Estatísticas</h4>
      <div className="grid grid-cols-2 gap-1">
        {items.map((item) => (
          <div key={item.label} className="flex items-center gap-2 px-2 py-1.5 rounded-lg">
            <item.icon size={12} className="text-neutral-400 shrink-0" />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">{item.value}</p>
              <p className="text-[10px] text-neutral-400">{item.label}</p>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
