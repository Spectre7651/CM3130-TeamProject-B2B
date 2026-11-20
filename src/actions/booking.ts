"use server";

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { createClient } from "@/utils/supabase/server";
import { getRobotModel } from "@/data/robots";
import { MAX_HOURS_WITHOUT_APPROVAL } from "@/utils/booking";

function backTo(slug: string, params: Record<string, string>): never {
  redirect(`/equipment/${slug}?${new URLSearchParams(params)}`);
}

export async function createBooking(formData: FormData) {
  const slug = (formData.get("equipment") as string) ?? "";
  const date = formData.get("date") as string;
  const startTime = formData.get("startTime") as string;
  const hours = Number(formData.get("hours"));
  const purpose = ((formData.get("purpose") as string) ?? "").trim();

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

  const fail = (message: string): never => backTo(slug, { error: message });

  if (!date || !startTime) fail("Please choose a date and start time");

  const start = new Date(`${date}T${startTime}`);
  if (Number.isNaN(start.getTime())) fail("Invalid date or time");
  if (start < new Date()) fail("Bookings can't start in the past");

  if (!Number.isInteger(hours) || hours < 1) {
    fail("Bookings must be at least 1 whole hour");
  }

  const needsApproval =
    model.approvalNeeded || hours > MAX_HOURS_WITHOUT_APPROVAL;

  if (purpose.length < 5) {
    fail("Please tell us briefly what the booking is for");
  }

  // TODO: save to Supabase once the bookings table exists, e.g.
  // await supabase.from("bookings").insert({
  //   user_id: user.id, equipment_slug: slug, starts_at: start, hours, purpose,
  // });
  // and check the item isn't already fully booked for that slot.
  // Store `needsApproval` so technicians can review pending requests.

  const summary = `${model.name} for ${date} at ${startTime} (${hours}h)`;
  backTo(slug, {
    success: needsApproval
      ? `Request sent: ${summary}. A technician needs to approve it.`
      : `Booked ${summary}`,
  });
}
