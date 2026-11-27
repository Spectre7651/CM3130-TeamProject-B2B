"use client";

import { useState } from "react";
import { decideBooking } from "@/actions/adminBooking";
import type { Booking } from "@/data/bookings";
import { dayLabel, monthParam } from "@/utils/calendar";
import BookingCalendar, {
  statusOf,
  type BookingCalendarProps,
} from "@/components/bookings/BookingCalendar";
import ConfirmDialog from "@/components/ConfirmDialog";

type Decision = "approve" | "reject" | "revoke";

const DECISIONS: Record<
  Decision,
  {
    button: string;
    title: string;
    confirm: string;
    pending: string;
    outcome: string;
    tone: "primary" | "danger";
  }
> = {
  approve: {
    button: "Approve",
    title: "Approve this booking?",
    confirm: "Approve",
    pending: "Approving…",
    outcome: "It will show as confirmed to the person who booked it.",
    tone: "primary",
  },
  reject: {
    button: "Reject",
    title: "Reject this booking?",
    confirm: "Reject",
    pending: "Rejecting…",
    outcome:
      "The equipment will be freed up for others to book. This can't be undone.",
    tone: "danger",
  },
  revoke: {
    button: "Revoke approval",
    title: "Revoke this approved booking?",
    confirm: "Revoke approval",
    pending: "Revoking…",
    outcome:
      "It's already been approved, so the person who booked it may be counting on it. The equipment will be freed up for others to book. This can't be undone.",
    tone: "danger",
  },
};

const when = (booking: Booking) => {
  const start = booking.booking_start!;
  const end = booking.booking_end;
  const day = (t: string) => dayLabel(t.slice(0, 10));
  const time = (t: string) => t.slice(11, 16);
  if (!end) return `${day(start)}, ${time(start)}`;
  return start.slice(0, 10) === end.slice(0, 10)
    ? `${day(start)}, ${time(start)}–${time(end)}`
    : `${day(start)}, ${time(start)} – ${day(end)}, ${time(end)}`;
};

export default function AdminBookingCalendar(
  props: Pick<BookingCalendarProps, "month" | "bookings" | "today">,
) {
  const [target, setTarget] = useState<{
    booking: Booking;
    decision: Decision;
  } | null>(null);

  const [shownBookings, setShownBookings] = useState(props.bookings);
  if (shownBookings !== props.bookings) {
    setShownBookings(props.bookings);
    setTarget(null);
  }

  const details = target && DECISIONS[target.decision];

  return (
    <>
      <BookingCalendar
        {...props}
        basePath="/admin/bookings"
        emptyMessage="Nobody has booked anything this month."
        renderActions={(booking) => {
          const status = statusOf(booking);
          if (status !== "pending" && status !== "approved") return null;
          const decisions: Decision[] =
            status === "pending" ? ["approve", "reject"] : ["revoke"];
          return (
            <div className="flex flex-wrap justify-end gap-2">
              {decisions.map((decision) => (
                <button
                  key={decision}
                  type="button"
                  onClick={() => setTarget({ booking, decision })}
                  className={`cursor-pointer rounded-md px-4 py-1.5 text-sm font-semibold shadow-sm transition-colors ${
                    decision === "approve"
                      ? "bg-brand hover:bg-brand-dark text-white"
                      : "border-accent text-accent hover:bg-accent/10 border bg-white"
                  }`}
                >
                  {DECISIONS[decision].button}
                </button>
              ))}
            </div>
          );
        }}
      />

      <ConfirmDialog
        open={target !== null}
        title={details?.title ?? ""}
        confirmLabel={details?.confirm ?? ""}
        pendingLabel={details?.pending ?? ""}
        tone={details?.tone}
        action={decideBooking}
        onClose={() => setTarget(null)}
      >
        {target && details && (
          <>
            <input type="hidden" name="id" value={target.booking.id} />
            <input
              type="hidden"
              name="decision"
              value={target.decision === "approve" ? "approve" : "reject"}
            />
            <input type="hidden" name="month" value={monthParam(props.month)} />
            <p>
              <span className="text-brand-dark font-semibold">
                {target.booking.title}
              </span>
              {target.booking.email && <> for {target.booking.email}</>}
              <br />
              {when(target.booking)}
            </p>
            <p>{details.outcome}</p>
          </>
        )}
      </ConfirmDialog>
    </>
  );
}
