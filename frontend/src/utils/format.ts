import { format, formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export function formatDate(date: string | Date): string {
  return format(new Date(date), "d 'de' MMMM 'de' yyyy 'às' HH:mm", { locale: ptBR });
}

export function formatRelative(date: string | Date): string {
  return formatDistanceToNow(new Date(date), { addSuffix: true, locale: ptBR });
}

export function wordCount(text: string): number {
  const clean = text.replace(/<[^>]*>/g, '').trim();
  if (!clean) return 0;
  return clean.split(/\s+/).length;
}

export function charCount(text: string): number {
  return text.replace(/<[^>]*>/g, '').length;
}

export function readingTime(text: string): string {
  const words = wordCount(text);
  const minutes = Math.ceil(words / 200);
  if (minutes < 1) return 'Menos de 1 min';
  if (minutes === 1) return '1 min';
  return `${minutes} min`;
}

export function truncate(str: string, len: number): string {
  if (str.length <= len) return str;
  return str.slice(0, len) + '…';
}

export function generateId(): string {
  return crypto.randomUUID();
}

export function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, '');
}
