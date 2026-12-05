/** Pure date helpers (no DOM, no timezone surprises: everything is "YYYY-MM-DD" keys). */

export const MONTHS_RO = [
  "ianuarie",
  "februarie",
  "martie",
  "aprilie",
  "mai",
  "iunie",
  "iulie",
  "august",
  "septembrie",
  "octombrie",
  "noiembrie",
  "decembrie",
] as const;

/** Monday-first, as used in Romania. */
export const WEEKDAYS_SHORT_RO = ["L", "Ma", "Mi", "J", "V", "S", "D"] as const;
export const WEEKDAYS_LONG_RO = [
  "Luni",
  "Marți",
  "Miercuri",
  "Joi",
  "Vineri",
  "Sâmbătă",
  "Duminică",
] as const;

export interface YearMonth {
  year: number;
  /** 0-11 */
  month: number;
}

const pad = (n: number) => String(n).padStart(2, "0");

export function dateKey(year: number, month: number, day: number): string {
  return `${year}-${pad(month + 1)}-${pad(day)}`;
}

export function parseKey(key: string): {
  year: number;
  month: number;
  day: number;
} {
  const [y, m, d] = key.split("-").map(Number);
  return { year: y, month: m - 1, day: d };
}

export function todayKey(now: Date = new Date()): string {
  return dateKey(now.getFullYear(), now.getMonth(), now.getDate());
}

/** Monday = 0 … Sunday = 6 */
export function weekdayIndex(key: string): number {
  const { year, month, day } = parseKey(key);
  return (new Date(Date.UTC(year, month, day)).getUTCDay() + 6) % 7;
}

export function daysBetween(fromKey: string, toKey: string): number {
  const a = parseKey(fromKey);
  const b = parseKey(toKey);
  const ms =
    Date.UTC(b.year, b.month, b.day) - Date.UTC(a.year, a.month, a.day);
  return Math.round(ms / 86_400_000);
}

export function formatLongDate(key: string): string {
  const { month, day } = parseKey(key);
  return `${WEEKDAYS_LONG_RO[weekdayIndex(key)]}, ${day} ${MONTHS_RO[month]}`;
}

export function formatMonthLabel({ year, month }: YearMonth): string {
  return `${MONTHS_RO[month]} ${year}`;
}

export function monthOf(key: string): YearMonth {
  const { year, month } = parseKey(key);
  return { year, month };
}

export function compareMonths(a: YearMonth, b: YearMonth): number {
  return a.year * 12 + a.month - (b.year * 12 + b.month);
}

export function addMonths(
  { year, month }: YearMonth,
  delta: number,
): YearMonth {
  const total = year * 12 + month + delta;
  return { year: Math.floor(total / 12), month: ((total % 12) + 12) % 12 };
}

/** Weeks of a month, Monday-first; `null` pads days outside the month. */
export function monthGrid({ year, month }: YearMonth): (number | null)[][] {
  const first = weekdayIndex(dateKey(year, month, 1));
  const length = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const cells: (number | null)[] = [
    ...Array<null>(first).fill(null),
    ...Array.from({ length }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks: (number | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

/** "azi", "mâine", "peste 3 zile" */
export function relativeDays(from: string, to: string): string {
  const n = daysBetween(from, to);
  if (n <= 0) return "azi";
  if (n === 1) return "mâine";
  return `peste ${n} zile`;
}
