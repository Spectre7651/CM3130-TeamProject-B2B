import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { getCurrentUser, isStaffRole } from "@/utils/auth";
import { getAllBookingsForMonth } from "@/data/bookings";
import { parseMonth, todayKey } from "@/utils/calendar";
import AdminBookingCalendar from "@/components/bookings/AdminBookingCalendar";
import CalendarSkeleton from "@/components/bookings/CalendarSkeleton";
import FormError from "@/components/auth/FormError";

export const metadata: Metadata = {
  title: "All bookings | RGU Robotics Lab",
};

export default function AllBookingsPage({
  searchParams,
}: PageProps<"/admin/bookings">) {
  return (
    <main className="bg-brand-light flex-1 px-4 py-12">
      <div className="mx-auto max-w-5xl">
        <h1 className="text-brand-dark text-3xl font-bold">All bookings</h1>
        <p className="text-foreground/80 mt-2">
          Every equipment booking in the lab. Approve or reject the ones waiting
          on a technician.
        </p>

        <div className="mt-8">
          <Suspense fallback={null}>
            <FormError searchParams={searchParams} />
          </Suspense>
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
  searchParams: PageProps<"/admin/bookings">["searchParams"];
}) {
  await connection();
  const user = await getCurrentUser();
  if (!user) {
    redirect(
      `/login?${new URLSearchParams({
        error: "Please log in to see all bookings",
        next: "/admin/bookings",
      })}`,
    );
  }
  if (!isStaffRole(user.role)) redirect("/");

  const supabase = createClient(await cookies());
  const today = todayKey();
  const month = parseMonth((await searchParams).month, today);
  const bookings = await getAllBookingsForMonth(supabase, month);

  return (
    <AdminBookingCalendar month={month} bookings={bookings} today={today} />
  );
}
