import "server-only";
import type { createClient } from "@/utils/supabase/server";
import { dateKey, shiftMonth, type Month } from "@/utils/calendar";

export type Booking = {
  id: number;
  booking_start: string | null;
  booking_end: string | null;
  location: string | null;
  approved: number | null;
  reason: string | null;
  returned_at: string | null;
};

export async function getMyBookingsForMonth(
  supabase: ReturnType<typeof createClient>,
  userId: string,
  month: Month,
): Promise<Booking[]> {
  const next = shiftMonth(month, 1);

  const { data, error } = await supabase
    .from("bookings")
    .select(
      "id, booking_start, booking_end, location, approved, reason, returned_at",
    )
    .eq("userid", userId)
    .lt("booking_start", dateKey(next.year, next.month, 1))
    .gte("booking_end", dateKey(month.year, month.month, 1))
    .order("booking_start");

  if (error) throw new Error(`Could not load bookings: ${error.message}`);
  return data ?? [];
}
