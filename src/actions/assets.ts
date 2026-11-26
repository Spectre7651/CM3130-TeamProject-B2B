"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { createClient } from "@/utils/supabase/server";
import { getCurrentUser, isStaffRole } from "@/utils/auth";

const PAGE = "/admin/assets";
const MAX_UNITS_PER_ADD = 50;

type Status = Record<string, unknown> | null;

const fail = (message: string, id?: string): never =>
  redirect(
    `${PAGE}?${new URLSearchParams({ error: message, ...(id && { edit: id }) })}${id ? `#asset-${id}` : ""}`,
  );

async function staffClient() {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?${new URLSearchParams({ next: PAGE })}`);
  if (!isStaffRole(user.role)) redirect("/");
  return createClient(await cookies());
}

function parseStatus(
  raw: FormDataEntryValue | null,
  label: string,
  id?: string,
): Status {
  const text = String(raw ?? "").trim();
  if (!text) return null;
  try {
    const value: unknown = JSON.parse(text);
    if (typeof value === "object" && value !== null && !Array.isArray(value))
      return value as Record<string, unknown>;
  } catch {}
  return fail(`${label} tags are invalid`, id);
}

function parseAsset(formData: FormData, id?: string) {
  const name = String(formData.get("name") ?? "").trim();
  if (!name) fail("Name is required", id);

  const text = (key: string) => String(formData.get(key) ?? "").trim() || null;
  const room = text("room");
  const sublocation = text("sublocation");

  return {
    name,
    description: text("description"),
    approval_needed: formData.get("approval_needed") === "on",
    home_location: room || sublocation ? { room, sublocation } : null,
    current_status: parseStatus(
      formData.get("current_status"),
      "Current status",
      id,
    ),
    desired_status: parseStatus(
      formData.get("desired_status"),
      "Desired status",
      id,
    ),
  };
}

function done(notice: string): never {
  revalidatePath(PAGE);
  revalidatePath("/equipment", "layout");
  redirect(`${PAGE}?notice=${notice}`);
}

export async function createAsset(formData: FormData) {
  const supabase = await staffClient();
  const asset = parseAsset(formData);

  const units = Number(formData.get("units") ?? 1);
  if (!Number.isInteger(units) || units < 1 || units > MAX_UNITS_PER_ADD)
    fail(`Units must be between 1 and ${MAX_UNITS_PER_ADD}`);

  const { error } = await supabase
    .from("robots")
    .insert(Array.from({ length: units }, () => asset));
  if (error) fail(error.message);

  done("asset-added");
}

export async function updateAsset(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  const supabase = await staffClient();
  const asset = parseAsset(formData, id);

  const { data, error } = await supabase
    .from("robots")
    .update(asset)
    .eq("id", id)
    .select("id");
  if (error) fail(error.message, id);
  if (!data?.length) fail("Asset not found");

  done("asset-saved");
}

export async function deleteAsset(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  const supabase = await staffClient();

  const { data: stats, error: statsError } = await supabase.rpc(
    "robot_booking_stats",
  );
  if (statsError) fail(statsError.message, id);

  const own = (
    (stats ?? []) as {
      robot_id: string;
      upcoming: number;
      booked_now: boolean;
    }[]
  ).find((s) => s.robot_id === id);
  if (own && (own.upcoming > 0 || own.booked_now))
    fail(
      "This asset has current or upcoming bookings. Mark it unavailable instead, or deal with those bookings first.",
      id,
    );

  const { data, error } = await supabase
    .from("robots")
    .delete()
    .eq("id", id)
    .select("id");
  if (error) fail(error.message, id);
  if (!data?.length) fail("Asset not found");

  done("asset-deleted");
}
