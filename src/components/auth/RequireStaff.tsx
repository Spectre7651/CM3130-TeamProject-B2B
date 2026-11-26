import { connection } from "next/server";
import { redirect } from "next/navigation";
import { getCurrentUser, isStaffRole } from "@/utils/auth";

export default async function RequireStaff() {
  await connection();
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!isStaffRole(user.role)) redirect("/");
  return null;
}
