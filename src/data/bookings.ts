import "server-only";
import type { createClient } from "@/utils/supabase/server";
import type { HomeLocation } from "@/data/robots";
import { dateKey, shiftMonth, type Month } from "@/utils/calendar";

export type Booking = {
  id: number;
  booking_start: string | null;
  booking_end: string | null;
  approved: number | null;
  reason: string | null;
  title: string;
  locations: string[];
};

type BookingRow = {
  id: number;
  booking_start: string | null;
  booking_end: string | null;
  location: string | null;
  approved: number | null;
  reason: string | null;
  assets: unknown;
};

type AssetRow = {
  id: string;
  name: string | null;
  home_location: HomeLocation | null;
};

const assetIds = (assets: unknown): string[] =>
  Array.isArray(assets)
    ? assets.filter((id): id is string => typeof id === "string")
    : [];

const locationLabel = (location: HomeLocation | null) =>
  [location?.room, location?.sublocation].filter(Boolean).join(" · ");

export async function getMyBookingsForMonth(
  supabase: ReturnType<typeof createClient>,
  userId: string,
  month: Month,
): Promise<Booking[]> {
  const next = shiftMonth(month, 1);
  const monthStart = dateKey(month.year, month.month, 1);

  const { data, error } = await supabase
    .from("bookings")
    .select(
      "id, booking_start, booking_end, location, approved, reason, assets",
    )
    .eq("userid", userId)
    .lt("booking_start", dateKey(next.year, next.month, 1))
    .or(
      `booking_end.gte.${monthStart},and(booking_end.is.null,booking_start.gte.${monthStart})`,
    )
    .order("booking_start")
    .returns<BookingRow[]>();

  if (error) throw new Error(`Could not load bookings: ${error.message}`);
  if (!data?.length) return [];

  const ids = [...new Set(data.flatMap((row) => assetIds(row.assets)))];
  const assets = new Map<string, AssetRow>();
  if (ids.length > 0) {
    const { data: rows, error: assetError } = await supabase
      .from("robots")
      .select("id, name, home_location")
      .in("id", ids)
      .returns<AssetRow[]>();
    if (assetError)
      throw new Error(`Could not load booked equipment: ${assetError.message}`);
    for (const row of rows ?? []) assets.set(row.id, row);
  }

  return data.map((row) => {
    const booked = assetIds(row.assets)
      .map((id) => assets.get(id))
      .filter((asset): asset is AssetRow => Boolean(asset));

    const counts = new Map<string, number>();
    for (const asset of booked) {
      const name = asset.name?.trim() || "Unnamed equipment";
      counts.set(name, (counts.get(name) ?? 0) + 1);
    }
    const title =
      [...counts]
        .map(([name, count]) => (count > 1 ? `${count}× ${name}` : name))
        .join(", ") || "Booking";

    const locations = [
      ...new Set(
        [row.location, ...booked.map((a) => locationLabel(a.home_location))]
          .map((l) => l?.trim())
          .filter((l): l is string => Boolean(l)),
      ),
    ];

    return {
      id: row.id,
      booking_start: row.booking_start,
      booking_end: row.booking_end,
      approved: row.approved,
      reason: row.reason,
      title,
      locations,
    };
  });
}
