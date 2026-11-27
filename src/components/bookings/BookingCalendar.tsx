"use client";

import { useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { labNow } from "@/utils/booking";
import type { Booking } from "@/data/bookings";
import {
  dayLabel,
  monthGrid,
  monthLabel,
  monthParam,
  shiftMonth,
  type Month,
} from "@/utils/calendar";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const timeOf = (timestamp: string | null) => timestamp?.slice(11, 16) ?? "";
const dayOf = (timestamp: string) => timestamp.slice(0, 10);
const endDayOf = (booking: Booking) =>
  dayOf(booking.booking_end ?? booking.booking_start!);

/** Confirmed, already started, not returned yet. */
const canReturn = (booking: Booking) =>
  booking.approved === 1 &&
  !booking.returned_at &&
  booking.booking_start!.slice(0, 16) <= labNow();

export type Status = "approved" | "pending" | "rejected" | "returned";
export const statusOf = (booking: Booking): Status =>
  booking.returned_at
    ? "returned"
    : booking.approved === 1
      ? "approved"
      : booking.approved === 0
        ? "rejected"
        : "pending";

const STATUS_LABEL: Record<Status, string> = {
  approved: "Approved",
  pending: "Pending approval",
  rejected: "Rejected",
  returned: "Returned",
};

const BAR_STYLE: Record<Status, string> = {
  approved: "bg-brand text-white",
  pending: "border border-dashed border-accent bg-white text-accent",
  rejected: "bg-gray-200 text-gray-500 line-through",
  returned: "bg-green-700 text-white",
};

const BADGE_STYLE: Record<Status, string> = {
  approved: "bg-brand/10 text-brand",
  pending: "bg-accent/10 text-accent",
  rejected: "bg-gray-100 text-gray-500",
  returned: "bg-green-50 text-green-800",
};

type Segment = {
  booking: Booking;
  startCol: number;
  endCol: number;
  lane: number;
  isStart: boolean;
  isEnd: boolean;
};

function layoutWeek(week: (string | null)[], bookings: Booking[]) {
  const days = week.filter((day): day is string => day !== null);
  if (days.length === 0) return { segments: [], lanes: 0 };
  const first = days[0];
  const last = days[days.length - 1];

  const segments: Omit<Segment, "lane">[] = [];
  for (const booking of bookings) {
    if (!booking.booking_start) continue;
    const start = dayOf(booking.booking_start);
    const end = endDayOf(booking);
    if (end < first || start > last) continue;

    const from = start < first ? first : start;
    const to = end > last ? last : end;
    segments.push({
      booking,
      startCol: week.indexOf(from),
      endCol: week.indexOf(to),
      isStart: start === from,
      isEnd: end === to,
    });
  }

  segments.sort((a, b) => a.startCol - b.startCol || b.endCol - a.endCol || 0);

  const laneEnds: number[] = [];
  const placed = segments.map((segment) => {
    let lane = laneEnds.findIndex((end) => end < segment.startCol);
    if (lane === -1) lane = laneEnds.length;
    laneEnds[lane] = segment.endCol;
    return { ...segment, lane };
  });

  return { segments: placed, lanes: laneEnds.length };
}

export type BookingCalendarProps = {
  month: Month;
  bookings: Booking[];
  today: string;
  basePath: string;
  emptyMessage: ReactNode;
  renderActions?: (booking: Booking) => ReactNode;
  /** Show a Return link on the user's own bookings once they've started. */
  allowReturns?: boolean;
};

export default function BookingCalendar({
  month,
  bookings,
  today,
  basePath,
  emptyMessage,
  renderActions,
  allowReturns = false,
}: BookingCalendarProps) {
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const calendarRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const cells = monthGrid(month);
  const weeks = Array.from({ length: cells.length / 7 }, (_, i) =>
    cells.slice(i * 7, i * 7 + 7),
  );

  const select = (id: number, from: "calendar" | "list") => {
    if (selectedId === id) return setSelectedId(null);
    setSelectedId(id);
    const other = from === "calendar" ? listRef.current : calendarRef.current;
    other
      ?.querySelector(`[data-booking-id="${id}"]`)
      ?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  return (
    <div className="space-y-6">
      <section
        ref={calendarRef}
        className="border-brand overflow-hidden rounded-lg border-t-4 bg-white shadow-sm"
      >
        <header className="flex items-center justify-between gap-2 px-4 py-4 sm:px-6">
          <MonthLink
            basePath={basePath}
            month={shiftMonth(month, -1)}
            label="Previous month"
          >
            &larr;
          </MonthLink>
          <h2 className="text-brand-dark text-xl font-bold">
            {monthLabel(month)}
          </h2>
          <MonthLink
            basePath={basePath}
            month={shiftMonth(month, 1)}
            label="Next month"
          >
            &rarr;
          </MonthLink>
        </header>

        <div className="bg-brand-light text-foreground/70 grid grid-cols-7 text-center text-xs font-semibold uppercase">
          {WEEKDAYS.map((weekday) => (
            <div key={weekday} className="py-2">
              {weekday}
            </div>
          ))}
        </div>

        <div className="bg-brand/10 space-y-px">
          {weeks.map((week) => (
            <Week
              key={week.find(Boolean)}
              week={week}
              bookings={bookings}
              today={today}
              selectedId={selectedId}
              onSelect={(id) => select(id, "calendar")}
            />
          ))}
        </div>
      </section>

      <section className="border-accent rounded-lg border-l-4 bg-white p-6 shadow-sm">
        <h2 className="text-brand-dark text-lg font-semibold">
          Bookings in {monthLabel(month)}
        </h2>
        {bookings.length === 0 ? (
          <p className="text-foreground/70 mt-2">{emptyMessage}</p>
        ) : (
          <ul ref={listRef} className="mt-4 space-y-2">
            {bookings.map((booking) => (
              <BookingRow
                key={booking.id}
                booking={booking}
                selected={booking.id === selectedId}
                onSelect={() => select(booking.id, "list")}
                actions={
                  <>
                    {allowReturns && canReturn(booking) && (
                      <Link
                        href={`/bookings/${booking.id}/return`}
                        className="bg-brand hover:bg-brand-dark rounded-md px-4 py-1.5 text-sm font-semibold text-white shadow-sm transition-colors"
                      >
                        Return
                      </Link>
                    )}
                    {renderActions?.(booking)}
                  </>
                }
              />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function MonthLink({
  basePath,
  month,
  label,
  children,
}: {
  basePath: string;
  month: Month;
  label: string;
  children: ReactNode;
}) {
  return (
    <Link
      href={`${basePath}?month=${monthParam(month)}`}
      aria-label={label}
      className="text-brand hover:bg-brand-light rounded-md px-3 py-1 text-lg font-bold transition-colors"
    >
      {children}
    </Link>
  );
}

function Week({
  week,
  bookings,
  today,
  selectedId,
  onSelect,
}: {
  week: (string | null)[];
  bookings: Booking[];
  today: string;
  selectedId: number | null;
  onSelect: (id: number) => void;
}) {
  const { segments, lanes } = layoutWeek(week, bookings);

  return (
    <div
      className="grid grid-cols-7 gap-x-px"
      style={{
        gridTemplateRows: `2rem repeat(${lanes}, auto) minmax(1.5rem, 1fr)`,
      }}
    >
      {week.map((day, col) => (
        <div
          key={day ?? `pad-${col}`}
          aria-current={day === today ? "date" : undefined}
          className={`min-h-16 p-1 sm:min-h-28 sm:p-2 ${day ? "bg-white" : "bg-gray-50"}`}
          style={{ gridColumn: col + 1, gridRow: "1 / -1" }}
        >
          {day && (
            <span
              className={`inline-flex size-6 items-center justify-center rounded-full text-xs font-semibold sm:text-sm ${
                day === today ? "bg-brand text-white" : "text-foreground/80"
              }`}
            >
              {Number(day.slice(8))}
            </span>
          )}
        </div>
      ))}

      {segments.map((segment) => (
        <Bar
          key={`${segment.booking.id}-${segment.startCol}`}
          segment={segment}
          selected={segment.booking.id === selectedId}
          dimmed={selectedId !== null && segment.booking.id !== selectedId}
          onSelect={() => onSelect(segment.booking.id)}
        />
      ))}
    </div>
  );
}

function Bar({
  segment,
  selected,
  dimmed,
  onSelect,
}: {
  segment: Segment;
  selected: boolean;
  dimmed: boolean;
  onSelect: () => void;
}) {
  const { booking, startCol, endCol, lane, isStart, isEnd } = segment;
  const status = statusOf(booking);

  return (
    <button
      type="button"
      data-booking-id={booking.id}
      onClick={onSelect}
      aria-pressed={selected}
      aria-label={`${booking.title}, ${dayLabel(dayOf(booking.booking_start!))} ${timeOf(booking.booking_start)}, ${STATUS_LABEL[status]}`}
      title={[
        booking.title,
        booking.email,
        ...booking.locations,
        booking.reason,
      ]
        .filter(Boolean)
        .join("\n")}
      className={`relative z-10 my-0.5 cursor-pointer truncate px-1 py-0.5 text-left text-[10px] leading-tight font-medium transition sm:px-1.5 sm:text-xs ${BAR_STYLE[status]} ${
        isStart ? "ml-0.5 rounded-l sm:ml-1" : "-ml-px"
      } ${isEnd ? "mr-0.5 rounded-r sm:mr-1" : "-mr-px"} ${
        selected ? "ring-accent ring-2 ring-offset-1" : ""
      } ${dimmed ? "opacity-40" : ""}`}
      style={{
        gridColumn: `${startCol + 1} / ${endCol + 2}`,
        gridRow: lane + 2,
      }}
    >
      <span className="hidden sm:inline">
        {isStart ? `${timeOf(booking.booking_start)} ` : "… "}
      </span>
      {booking.title}
    </button>
  );
}

function BookingRow({
  booking,
  selected,
  onSelect,
  actions,
}: {
  booking: Booking;
  selected: boolean;
  onSelect: () => void;
  actions?: ReactNode;
}) {
  const start = booking.booking_start!;
  const end = booking.booking_end;
  const sameDay = !end || dayOf(start) === dayOf(end);
  const status = statusOf(booking);

  return (
    <li
      className={`rounded-md border transition-colors ${
        selected
          ? "border-accent bg-accent/5 ring-accent ring-1"
          : "hover:bg-brand-light/60 border-transparent"
      }`}
    >
      <button
        type="button"
        data-booking-id={booking.id}
        onClick={onSelect}
        aria-pressed={selected}
        className="flex w-full cursor-pointer flex-col gap-1 px-3 py-3 text-left sm:flex-row sm:items-center sm:justify-between sm:gap-4"
      >
        <div className="min-w-0">
          <p className="text-brand-dark font-semibold">{booking.title}</p>
          {booking.email !== undefined && (
            <p className="text-foreground/80 truncate text-sm">
              Booked by{" "}
              <span className="font-medium">
                {booking.email ?? "unknown user"}
              </span>
            </p>
          )}
          <p className="text-foreground/80 text-sm">
            {dayLabel(dayOf(start))}, {timeOf(start)}
            {end &&
              (sameDay
                ? `–${timeOf(end)}`
                : ` – ${dayLabel(dayOf(end))}, ${timeOf(end)}`)}
          </p>
          <p className="text-foreground/70 text-sm">
            {booking.locations.length > 0
              ? booking.locations.join("; ")
              : "No location listed"}
          </p>
          {booking.reason && (
            <p
              className={`text-foreground/60 mt-1 text-sm italic ${selected ? "" : "truncate"}`}
            >
              {booking.reason}
            </p>
          )}
        </div>
        <span
          className={`shrink-0 self-start rounded-full px-3 py-1 text-xs font-semibold whitespace-nowrap sm:self-auto ${BADGE_STYLE[status]}`}
        >
          {STATUS_LABEL[status]}
        </span>
      </button>
      <div className="flex flex-wrap justify-end gap-2 px-3 pb-3 empty:hidden">
        {actions}
      </div>
    </li>
  );
}
