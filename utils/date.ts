import type { DateRange, PeriodOption } from '@/types/finance';

export function toISODate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseISODate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function addDays(iso: string, delta: number): string {
  const d = parseISODate(iso);
  d.setDate(d.getDate() + delta);
  return toISODate(d);
}

export function getStartOfWeek(ref: Date = new Date()): Date {
  const d = new Date(ref.getFullYear(), ref.getMonth(), ref.getDate());
  const day = d.getDay(); // 0=Sun, 1=Mon...
  const diffToMonday = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diffToMonday);
  return d;
}

export function getPeriodRange(
  option: PeriodOption,
  customRange?: DateRange,
  refDate: Date = new Date()
): DateRange {
  const today = new Date(refDate.getFullYear(), refDate.getMonth(), refDate.getDate());

  switch (option) {
    case 'this_week': {
      const start = getStartOfWeek(today);
      const end = new Date(start);
      end.setDate(start.getDate() + 6);
      return { startDate: toISODate(start), endDate: toISODate(end) };
    }
    case 'last_week': {
      const thisStart = getStartOfWeek(today);
      const start = new Date(thisStart);
      start.setDate(thisStart.getDate() - 7);
      const end = new Date(start);
      end.setDate(start.getDate() + 6);
      return { startDate: toISODate(start), endDate: toISODate(end) };
    }
    case 'this_month': {
      const start = new Date(today.getFullYear(), today.getMonth(), 1);
      const end = new Date(today.getFullYear(), today.getMonth() + 1, 0);
      return { startDate: toISODate(start), endDate: toISODate(end) };
    }
    case 'last_month': {
      const start = new Date(today.getFullYear(), today.getMonth() - 1, 1);
      const end = new Date(today.getFullYear(), today.getMonth(), 0);
      return { startDate: toISODate(start), endDate: toISODate(end) };
    }
    case 'custom': {
      if (customRange && customRange.startDate <= customRange.endDate) {
        return customRange;
      }
      return getPeriodRange('this_month', undefined, refDate);
    }
  }
}

export function getPreviousComparableRange(
  option: PeriodOption,
  currentRange: DateRange,
  refDate: Date = new Date()
): DateRange {
  if (option === 'this_week') {
    return getPeriodRange('last_week', undefined, refDate);
  }
  if (option === 'this_month') {
    return getPeriodRange('last_month', undefined, refDate);
  }
  const days = getDayCountInRange(currentRange);
  const prevEnd = addDays(currentRange.startDate, -1);
  const prevStart = addDays(prevEnd, -(days - 1));
  return { startDate: prevStart, endDate: prevEnd };
}

export function getDayCountInRange(range: DateRange): number {
  const start = parseISODate(range.startDate);
  const end = parseISODate(range.endDate);
  const diff = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  return Math.max(1, diff + 1);
}

export function isDateInRange(iso: string, range: DateRange): boolean {
  return iso >= range.startDate && iso <= range.endDate;
}

export function formatDisplayDate(iso: string, refDate: Date = new Date()): string {
  const todayIso = toISODate(refDate);
  const yesterdayIso = addDays(todayIso, -1);
  if (iso === todayIso) return 'Today';
  if (iso === yesterdayIso) return 'Yesterday';

  const d = parseISODate(iso);
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: d.getFullYear() !== refDate.getFullYear() ? 'numeric' : undefined,
  });
}

export function formatShortDate(iso: string): string {
  const d = parseISODate(iso);
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

export function getMonthKey(iso: string): string {
  return iso.slice(0, 7); // YYYY-MM
}

export function getDatesBetween(range: DateRange): string[] {
  const result: string[] = [];
  let cursor = range.startDate;
  let guard = 0;
  while (cursor <= range.endDate && guard < 366) {
    result.push(cursor);
    cursor = addDays(cursor, 1);
    guard += 1;
  }
  return result;
}
