import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { getMyBookingsForMonth } from "@/data/bookings";
import { parseMonth, todayKey } from "@/utils/calendar";
import BookingCalendar from "@/components/bookings/BookingCalendar";

export const metadata: Metadata = {
  title: "My bookings | RGU Robotics Lab",
};

export default function BookingsPage({ searchParams }: PageProps<"/bookings">) {
  return (
    <main className="bg-brand-light flex-1 px-4 py-12">
      <div className="mx-auto max-w-5xl">
        <h1 className="text-brand-dark text-3xl font-bold">My bookings</h1>
        <p className="text-foreground/80 mt-2">
          The days you&apos;ve got lab equipment booked.
        </p>

        <div className="mt-8">
          <Suspense fallback={<CalendarSkeleton />}>
            <Calendar searchParams={searchParams} />
          </Suspense>
        </div>
      </div>
    </main>
  );
}

async function Calendar({
  searchParams,
}: {
  searchParams: PageProps<"/bookings">["searchParams"];
}) {
  await connection();
  const supabase = createClient(await cookies());
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(
      `/login?${new URLSearchParams({
        error: "Please log in to see your bookings",
        next: "/bookings",
      })}`,
    );
  }

  const today = todayKey();
  const month = parseMonth((await searchParams).month, today);
  const bookings = await getMyBookingsForMonth(supabase, user.id, month);

  return <BookingCalendar month={month} bookings={bookings} today={today} />;
}

function CalendarSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="border-brand animate-pulse rounded-lg border-t-4 bg-white p-6 shadow-sm"
    >
      <div className="bg-brand-light mx-auto h-7 w-48 rounded" />
      <div className="mt-6 grid grid-cols-7 gap-2">
        {Array.from({ length: 35 }, (_, i) => (
          <div key={i} className="bg-brand-light h-16 rounded sm:h-28" />
        ))}
      </div>
    </div>
  );
}
