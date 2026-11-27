"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { createClient } from "@/utils/supabase/server";
import { getCurrentUser, isStaffRole } from "@/utils/auth";

export async function decideBooking(formData: FormData) {
  const id = Number(formData.get("id"));
  const decision = String(formData.get("decision") ?? "");
  const month = String(formData.get("month") ?? "");

  const back = (params: Record<string, string>) =>
    redirect(
      `/admin/bookings?${new URLSearchParams(
        /^\d{4}-\d{2}$/.test(month) ? { month, ...params } : params,
      )}`,
    );

  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!isStaffRole(user.role)) redirect("/");

  if (
    !Number.isInteger(id) ||
    (decision !== "approve" && decision !== "reject")
  )
    back({ error: "Something went wrong, please try again" });

  const supabase = createClient(await cookies());
  const { error } = await supabase.rpc("set_booking_approval", {
    p_booking_id: id,
    p_approve: decision === "approve",
  });
  if (error) back({ error: error.message });

  revalidatePath("/admin/bookings");
  revalidatePath("/bookings");
  back({
    notice: decision === "approve" ? "booking-approved" : "booking-rejected",
  });
}
