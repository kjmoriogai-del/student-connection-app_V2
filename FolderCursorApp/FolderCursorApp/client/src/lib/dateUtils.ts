import { format, formatDistanceToNow, isPast, isWithinInterval, addHours } from 'date-fns';
import { ko } from 'date-fns/locale';

export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return format(d, 'PPP', { locale: ko });
}

export function formatDateTime(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return format(d, 'PPP p', { locale: ko });
}

export function formatTime(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return format(d, 'p', { locale: ko });
}

export function formatRelative(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return formatDistanceToNow(d, { addSuffix: true, locale: ko });
}

export function canLeaveFeedback(eventEndDate: Date | string): boolean {
  const endDate = typeof eventEndDate === 'string' ? new Date(eventEndDate) : eventEndDate;
  const now = new Date();
  const twentyFourHoursLater = addHours(endDate, 24);
  
  return isPast(endDate) && isWithinInterval(now, { start: endDate, end: twentyFourHoursLater });
}
