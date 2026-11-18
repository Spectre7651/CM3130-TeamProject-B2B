"use server";

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { createClient } from "@/utils/supabase/server";
import { equipment } from "@/data/equipment";

function fail(message: string, item?: string): never {
  const params = new URLSearchParams({ error: message });
  if (item) params.set("item", item);
  redirect(`/book?${params}`);
}

export async function createBooking(formData: FormData) {
  const slug = formData.get("equipment") as string;
  const date = formData.get("date") as string;
  const startTime = formData.get("startTime") as string;
  const hours = Number(formData.get("hours"));
  const purpose = ((formData.get("purpose") as string) ?? "").trim();

  const supabase = createClient(await cookies());
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    redirect("/login?error=Please%20log%20in%20to%20book%20equipment");
  }

  const item = equipment.find((e) => e.slug === slug);
  if (!item) fail("Please choose a piece of equipment");

  if (!date || !startTime) fail("Please choose a date and start time", slug);

  const start = new Date(`${date}T${startTime}`);
  if (Number.isNaN(start.getTime())) fail("Invalid date or time", slug);
  if (start < new Date()) fail("Bookings can't start in the past", slug);

  if (!Number.isInteger(hours) || hours < 1 || hours > item.maxHours) {
    fail(`${item.name} can be booked for 1–${item.maxHours} hours`, slug);
  }

  if (purpose.length < 5) {
    fail("Please tell us briefly what the booking is for", slug);
  }

  // TODO: save to Supabase once the bookings table exists, e.g.
  // await supabase.from("bookings").insert({
  //   user_id: user.id, equipment_slug: slug, starts_at: start, hours, purpose,
  // });
  // and check the item isn't already fully booked for that slot.

  const params = new URLSearchParams({
    success: `${item.name} booked for ${date} at ${startTime} (${hours}h)`,
  });
  redirect(`/book?${params}`);
}
