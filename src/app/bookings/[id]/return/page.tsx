import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { returnBooking } from "@/actions/returns";
import { RETURN_CHECKLIST } from "@/utils/returns";

export const metadata: Metadata = {
  title: "Return equipment | RGU Robotics Lab",
};

type BookingRow = {
  id: number;
  booking_start: string | null;
  booking_end: string | null;
  assets: unknown;
  approved: number | null;
  returned_at: string | null;
};

export default function ReturnPage({
  params,
  searchParams,
}: PageProps<"/bookings/[id]/return">) {
  return (
    <main className="bg-brand-light flex-1 px-4 py-12">
      <div className="mx-auto max-w-2xl">
        <Link
          href="/bookings"
          className="text-brand hover:text-accent text-sm font-semibold hover:underline"
        >
          &larr; Your bookings
        </Link>

        <Suspense fallback={<PanelSkeleton />}>
          <ReturnPanel params={params} searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}

async function ReturnPanel({
  params,
  searchParams,
}: {
  params: PageProps<"/bookings/[id]/return">["params"];
  searchParams: PageProps<"/bookings/[id]/return">["searchParams"];
}) {
  await connection();
  const { id } = await params;
  const { error } = await searchParams;

  const bookingId = Number(id);
  if (!Number.isInteger(bookingId) || bookingId < 1) notFound();

  const supabase = createClient(await cookies());
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user)
    redirect(
      `/login?${new URLSearchParams({ next: `/bookings/${bookingId}/return` })}`,
    );

  // Users can only read their own bookings, so someone else's id shows 404.
  const { data: booking } = await supabase
    .from("bookings")
    .select("id, booking_start, booking_end, assets, approved, returned_at")
    .eq("id", bookingId)
    .maybeSingle<BookingRow>();
  if (!booking) notFound();

  const equipment = await equipmentNames(booking.assets);

  return (
    <div className="border-brand mt-4 rounded-lg border-t-4 bg-white p-8 shadow-sm">
      <h1 className="text-brand-dark text-3xl font-bold">Return equipment</h1>
      <p className="text-foreground/70 mt-2 text-lg">{equipment}</p>
      <p className="text-foreground/70 mt-1 text-sm">
        {formatSlot(booking.booking_start, booking.booking_end)}
      </p>

      {booking.returned_at ? (
        <p className="mt-6 rounded border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
          You returned this on {formatDate(booking.returned_at)}. Thank you!
        </p>
      ) : booking.approved !== 1 ? (
        <p className="mt-6 rounded border border-gray-200 bg-gray-50 px-4 py-3 text-sm">
          This booking isn&apos;t confirmed, so there is nothing to return.
        </p>
      ) : (
        <form action={returnBooking} className="mt-6 flex flex-col gap-5">
          <input type="hidden" name="bookingId" value={booking.id} />

          {typeof error === "string" && (
            <p className="rounded border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </p>
          )}

          <fieldset>
            <legend className="text-brand-dark mb-3 font-semibold">
              Before you return it, please check:
            </legend>
            <div className="flex flex-col gap-3">
              {RETURN_CHECKLIST.map((item) => (
                <label key={item.id} className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    name={item.id}
                    required
                    className="accent-brand mt-1 h-4 w-4"
                  />
                  <span>{item.label}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <button className="bg-brand hover:bg-brand-dark self-start rounded px-5 py-2 font-semibold text-white transition-colors">
            Confirm return
          </button>
        </form>
      )}
    </div>
  );
}

/** e.g. "2 × Turtlebot 3" from the booking's list of robot ids. */
async function equipmentNames(assets: unknown): Promise<string> {
  const ids = Array.isArray(assets)
    ? assets.filter((a): a is string => typeof a === "string")
    : [];
  if (ids.length === 0) return "Equipment";

  const supabase = createClient(await cookies());
  const { data } = await supabase.from("robots").select("name").in("id", ids);

  const counts = new Map<string, number>();
  for (const robot of data ?? []) {
    const name = robot.name ?? "Unnamed robot";
    counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  return (
    [...counts]
      .map(([name, n]) => (n > 1 ? `${n} × ${name}` : name))
      .join(", ") || "Equipment"
  );
}

/** "2026-11-30 10:00 – 12:00" from two "YYYY-MM-DDTHH:MM:SS" values. */
function formatSlot(start: string | null, end: string | null): string {
  if (!start || !end) return "";
  const s = start.replace("T", " ").slice(0, 16);
  const e = end.replace("T", " ").slice(0, 16);
  return s.slice(0, 10) === e.slice(0, 10)
    ? `${s} – ${e.slice(11)}`
    : `${s} – ${e}`;
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Europe/London",
  }).format(new Date(value));
}

function PanelSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="border-brand mt-4 h-80 animate-pulse rounded-lg border-t-4 bg-white shadow-sm"
    />
  );
}
