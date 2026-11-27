/** A calendar month. `month` is 1-12. */
export type Month = { year: number; month: number };

const pad = (n: number) => String(n).padStart(2, "0");

/** A day as `YYYY-MM-DD`, the same format bookings are stored in. */
export const dateKey = (year: number, month: number, day: number) =>
  `${year}-${pad(month)}-${pad(day)}`;

/** Today's date in the UK as `YYYY-MM-DD`, whatever timezone the server is in. */
export const todayKey = () =>
  new Date().toLocaleDateString("en-CA", { timeZone: "Europe/London" });

/** Reads a `?month=YYYY-MM` value, falling back to the month of `today`. */
export function parseMonth(value: unknown, today: string): Month {
  const match =
    typeof value === "string" ? /^(\d{4})-(\d{2})$/.exec(value) : null;
  if (match) {
    const year = Number(match[1]);
    const month = Number(match[2]);
    if (month >= 1 && month <= 12) return { year, month };
  }
  return { year: Number(today.slice(0, 4)), month: Number(today.slice(5, 7)) };
}

/** `?month=` value for a month. */
export const monthParam = ({ year, month }: Month) => `${year}-${pad(month)}`;

/** The month `by` months before (negative) or after (positive) `from`. */
export function shiftMonth({ year, month }: Month, by: number): Month {
  const index = year * 12 + (month - 1) + by;
  return { year: Math.floor(index / 12), month: (index % 12) + 1 };
}

/** e.g. "November 2026". */
export function monthLabel({ year, month }: Month) {
  return new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString("en-GB", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** e.g. "Thu 26 Nov". */
export function dayLabel(key: string) {
  return new Date(`${key}T00:00:00Z`).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
}

/**
 * The cells of a Monday-first month grid: a `YYYY-MM-DD` key for each day,
 * with `null` padding before the 1st and after the last day.
 */
export function monthGrid({ year, month }: Month): (string | null)[] {
  const firstWeekday = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();

  const cells: (string | null)[] = Array.from(
    { length: (firstWeekday + 6) % 7 },
    () => null,
  );
  for (let day = 1; day <= daysInMonth; day++) {
    cells.push(dateKey(year, month, day));
  }
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

/** Every `YYYY-MM-DD` from `start` to `end`, inclusive (capped at a year). */
export function daysBetween(start: string, end: string): string[] {
  const days: string[] = [];
  const cursor = new Date(`${start}T00:00:00Z`);
  const last = new Date(`${end}T00:00:00Z`);
  while (cursor <= last && days.length < 366) {
    days.push(cursor.toISOString().slice(0, 10));
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return days;
}
