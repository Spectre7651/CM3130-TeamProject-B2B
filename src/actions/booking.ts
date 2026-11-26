"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { createClient } from "@/utils/supabase/server";
import { getRobotModel } from "@/data/robots";
import {
  CLOSE_TIME,
  OPEN_TIME,
  hoursBetween,
  isOnSlot,
  isValidEndTime,
  isValidStartTime,
  isWeekend,
  labNow,
  parseLocalDateTime,
} from "@/utils/booking";

export async function createBooking(formData: FormData) {
  const slug = String(formData.get("equipment") ?? "");
  const rawStart = String(formData.get("start") ?? "");
  const rawEnd = String(formData.get("end") ?? "");
  const rawCount = String(formData.get("count") ?? "1");
  const purpose = String(formData.get("purpose") ?? "").trim();

  const fail: (message: string) => never = (message) =>
    redirect(
      `/equipment/${slug}?${new URLSearchParams({
        error: message,
        start: rawStart,
        end: rawEnd,
        count: rawCount,
        purpose,
      })}`,
    );

  const supabase = createClient(await cookies());
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    redirect(
      `/login?${new URLSearchParams({
        error: "Please log in to book equipment",
        next: `/equipment/${slug}`,
      })}`,
    );
  }

  const model = await getRobotModel(slug);
  if (!model) redirect("/equipment");

  const start = parseLocalDateTime(rawStart);
  const end = parseLocalDateTime(rawEnd);
  if (!start || !end) fail("Please choose a start and end date and time");
  if (!isOnSlot(start) || !isOnSlot(end))
    fail("Bookings must start and end on the hour or half hour");
  if (!isValidStartTime(start) || !isValidEndTime(end))
    fail(
      `Bookings must be within opening hours (${OPEN_TIME} to ${CLOSE_TIME})`,
    );
  if (isWeekend(start) || isWeekend(end))
    fail("Bookings can't start or end on a weekend");
  if (start.value < labNow()) fail("Bookings can't start in the past");
  if (hoursBetween(start, end) <= 0)
    fail("The booking must end after it starts");

  const count = Number(rawCount);
  if (!Number.isInteger(count) || count < 1) fail("Please book at least one");
  if (model.inService === 0) fail("This equipment is currently out of service");
  if (count > model.inService)
    fail(
      `Only ${model.inService} of these ${model.inService === 1 ? "is" : "are"} in service`,
    );

  if (purpose.length < 5)
    fail("Please tell us briefly what the booking is for");

  const { data: booking, error } = await supabase
    .rpc("create_booking", {
      p_robot_ids: model.ids,
      p_count: count,
      p_start: start.value,
      p_end: end.value,
      p_reason: purpose,
    })
    .single<{ approved: number | null }>();

  if (error || !booking) fail(error?.message ?? "Could not create the booking");

  revalidatePath("/bookings");
  redirect(
    `/bookings?notice=${booking.approved === 1 ? "booking-created" : "booking-requested"}`,
  );
}
