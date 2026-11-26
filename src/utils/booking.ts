/** Longest booking, in hours, that can be made without approval. */
export const MAX_HOURS_WITHOUT_APPROVAL = 8;

export const OPEN_TIME = "09:00";
export const CLOSE_TIME = "17:00";
export const SLOT_MINUTES = 30;

export const LAB_TIMEZONE = "Europe/London";

export type LocalDateTime = {
  value: string;
  date: string;
  minutes: number;
};

const toMinutes = (time: string) => {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
};

export function parseLocalDateTime(input: unknown): LocalDateTime | null {
  if (typeof input !== "string") return null;
  const match = /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})(?::00(?:\.0+)?)?$/.exec(
    input,
  );
  if (!match) return null;

  const [, date, hh, mm] = match;
  const h = Number(hh);
  const m = Number(mm);
  const check = new Date(`${date}T00:00:00Z`);
  if (
    Number.isNaN(check.getTime()) ||
    check.toISOString().slice(0, 10) !== date
  )
    return null;
  if (h > 23 || m > 59) return null;

  return { value: `${date}T${hh}:${mm}`, date, minutes: h * 60 + m };
}

export function labNow(now = new Date()): string {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: LAB_TIMEZONE,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(now)
      .map((p) => [p.type, p.value]),
  );
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`;
}

export function hoursBetween(start: LocalDateTime, end: LocalDateTime): number {
  const ms = (t: LocalDateTime) => Date.parse(`${t.value}:00Z`);
  return (ms(end) - ms(start)) / 3_600_000;
}

export const isOnSlot = (t: LocalDateTime) => t.minutes % SLOT_MINUTES === 0;

export const isValidStartTime = (t: LocalDateTime) =>
  t.minutes >= toMinutes(OPEN_TIME) && t.minutes < toMinutes(CLOSE_TIME);

export const isValidEndTime = (t: LocalDateTime) =>
  t.minutes > toMinutes(OPEN_TIME) && t.minutes <= toMinutes(CLOSE_TIME);

export const isWeekend = (t: LocalDateTime) => {
  const day = new Date(`${t.date}T00:00:00Z`).getUTCDay();
  return day === 0 || day === 6;
};

export const isOutOfService = (status: unknown) => {
  if (typeof status !== "object" || status === null) return false;
  const flags = status as Record<string, unknown>;
  return flags.broken === true || flags.unavailable === true;
};
