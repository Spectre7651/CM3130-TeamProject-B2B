"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { createClient } from "@/utils/supabase/server";
import { RETURN_CHECKLIST } from "@/utils/returns";

export async function returnBooking(formData: FormData) {
  const id = Number(formData.get("bookingId"));
  if (!Number.isInteger(id) || id < 1) redirect("/bookings");

  const returnPage = `/bookings/${id}/return`;
  const fail = (message: string): never =>
    redirect(`${returnPage}?${new URLSearchParams({ error: message })}`);

  const supabase = createClient(await cookies());
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect(`/login?${new URLSearchParams({ next: returnPage })}`);

  const checklist = Object.fromEntries(
    RETURN_CHECKLIST.map((item) => [item.id, formData.get(item.id) === "on"]),
  );
  if (!Object.values(checklist).every(Boolean))
    fail("Please tick every item on the checklist");

  // The database checks everything again (owner, confirmed, started,
  // not already returned, every item ticked).
  const { error } = await supabase.rpc("return_booking", {
    p_booking_id: id,
    p_checklist: checklist,
  });
  if (error) fail(error.message);

  revalidatePath("/bookings");
  redirect("/bookings?notice=booking-returned");
}
