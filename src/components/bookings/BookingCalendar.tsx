import Link from "next/link";
import { labNow } from "@/utils/booking";
import type { Booking } from "@/data/bookings";
import {
  dayLabel,
  daysBetween,
  monthGrid,
  monthLabel,
  monthParam,
  shiftMonth,
  type Month,
} from "@/utils/calendar";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
/** Bookings listed inside a day cell before it shows "+n more". */
const MAX_PER_DAY = 2;

const timeOf = (timestamp: string | null) => timestamp?.slice(11, 16) ?? "";
const dayOf = (timestamp: string) => timestamp.slice(0, 10);
const isApproved = (booking: Booking) => booking.approved === 1;
/** Confirmed, already started, not returned yet. */
const canReturn = (booking: Booking) =>
  isApproved(booking) &&
  !booking.returned_at &&
  booking.booking_start!.slice(0, 16) <= labNow();

/** Which bookings fall on each `YYYY-MM-DD`; multi-day bookings appear on every day. */
function groupByDay(bookings: Booking[]) {
  const byDay = new Map<string, Booking[]>();
  for (const booking of bookings) {
    if (!booking.booking_start) continue;
    const start = dayOf(booking.booking_start);
    const end = booking.booking_end ? dayOf(booking.booking_end) : start;
    for (const day of daysBetween(start, end)) {
      byDay.set(day, [...(byDay.get(day) ?? []), booking]);
    }
  }
  return byDay;
}

export default function BookingCalendar({
  month,
  bookings,
  today,
}: {
  month: Month;
  bookings: Booking[];
  today: string;
}) {
  const byDay = groupByDay(bookings);
  const cells = monthGrid(month);

  return (
    <div className="space-y-6">
      <section className="border-brand overflow-hidden rounded-lg border-t-4 bg-white shadow-sm">
        <header className="flex items-center justify-between gap-2 px-4 py-4 sm:px-6">
          <MonthLink month={shiftMonth(month, -1)} label="Previous month">
            &larr;
          </MonthLink>
          <h2 className="text-brand-dark text-xl font-bold">
            {monthLabel(month)}
          </h2>
          <MonthLink month={shiftMonth(month, 1)} label="Next month">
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

        <ol className="bg-brand/10 grid grid-cols-7 gap-px">
          {cells.map((day, index) =>
            day ? (
              <DayCell
                key={day}
                day={day}
                bookings={byDay.get(day) ?? []}
                isToday={day === today}
              />
            ) : (
              <li
                key={`pad-${index}`}
                aria-hidden="true"
                className="bg-gray-50"
              />
            ),
          )}
        </ol>
      </section>

      <section className="border-accent rounded-lg border-l-4 bg-white p-6 shadow-sm">
        <h2 className="text-brand-dark text-lg font-semibold">
          Bookings in {monthLabel(month)}
        </h2>
        {bookings.length === 0 ? (
          <p className="text-foreground/70 mt-2">
            You have no bookings this month.{" "}
            <Link
              href="/equipment"
              className="text-brand hover:text-accent font-semibold hover:underline"
            >
              Browse equipment
            </Link>
          </p>
        ) : (
          <ul className="divide-brand/10 mt-4 divide-y">
            {bookings.map((booking) => (
              <BookingRow key={booking.id} booking={booking} />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function MonthLink({
  month,
  label,
  children,
}: {
  month: Month;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={`/bookings?month=${monthParam(month)}`}
      aria-label={label}
      className="text-brand hover:bg-brand-light rounded-md px-3 py-1 text-lg font-bold transition-colors"
    >
      {children}
    </Link>
  );
}

function DayCell({
  day,
  bookings,
  isToday,
}: {
  day: string;
  bookings: Booking[];
  isToday: boolean;
}) {
  const hidden = bookings.length - MAX_PER_DAY;

  return (
    <li
      aria-current={isToday ? "date" : undefined}
      className={`min-h-16 p-1 sm:min-h-28 sm:p-2 ${bookings.length > 0 ? "bg-brand-light/60" : "bg-white"}`}
    >
      <span
        className={`inline-flex size-6 items-center justify-center rounded-full text-xs font-semibold sm:text-sm ${
          isToday ? "bg-brand text-white" : "text-foreground/80"
        }`}
      >
        {Number(day.slice(8))}
      </span>

      {bookings.length > 0 && (
        <>
          {/* Phones: a dot per day; the list below has the details. */}
          <span className="sr-only">
            {bookings.length} booking{bookings.length === 1 ? "" : "s"}
          </span>
          <span
            aria-hidden="true"
            className="bg-accent mx-auto mt-1 block size-2 rounded-full sm:hidden"
          />

          <ul className="mt-1 hidden space-y-1 sm:block">
            {bookings.slice(0, MAX_PER_DAY).map((booking) => (
              <li
                key={booking.id}
                className={`truncate rounded px-1.5 py-0.5 text-xs font-medium ${
                  isApproved(booking)
                    ? "bg-brand text-white"
                    : "border-accent text-accent border border-dashed bg-white"
                }`}
                title={booking.reason ?? undefined}
              >
                {dayOf(booking.booking_start!) === day &&
                  `${timeOf(booking.booking_start)} `}
                {booking.location ?? "Booking"}
              </li>
            ))}
            {hidden > 0 && (
              <li className="text-foreground/60 px-1.5 text-xs">
                +{hidden} more
              </li>
            )}
          </ul>
        </>
      )}
    </li>
  );
}

function BookingRow({ booking }: { booking: Booking }) {
  const start = booking.booking_start!;
  const end = booking.booking_end;
  const sameDay = !end || dayOf(start) === dayOf(end);

  return (
    <li className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
      <div>
        <p className="text-brand-dark font-semibold">
          {dayLabel(dayOf(start))}, {timeOf(start)}
          {end &&
            (sameDay
              ? `–${timeOf(end)}`
              : ` – ${dayLabel(dayOf(end))}, ${timeOf(end)}`)}
        </p>
        <p className="text-foreground/70 text-sm">
          {[booking.location, booking.reason].filter(Boolean).join(" · ") ||
            "No details"}
        </p>
      </div>
      <div className="flex items-center gap-2 self-start sm:self-auto">
        {booking.returned_at ? (
          <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold whitespace-nowrap text-green-800">
            Returned
          </span>
        ) : (
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold whitespace-nowrap ${
              isApproved(booking)
                ? "bg-brand/10 text-brand"
                : "bg-accent/10 text-accent"
            }`}
          >
            {isApproved(booking) ? "Approved" : "Pending approval"}
          </span>
        )}
        {canReturn(booking) && (
          <Link
            href={`/bookings/${booking.id}/return`}
            className="bg-brand hover:bg-brand-dark rounded-md px-3 py-1 text-xs font-semibold text-white transition-colors"
          >
            Return
          </Link>
        )}
      </div>
    </li>
  );
}
