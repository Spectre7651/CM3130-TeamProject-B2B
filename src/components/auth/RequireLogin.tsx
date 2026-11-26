import { connection } from "next/server";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/utils/auth";

// Sends logged-out visitors to /login, returning them here afterwards.
export default async function RequireLogin({ next }: { next: string }) {
  await connection();
  const user = await getCurrentUser();
  if (!user) redirect(`/login?${new URLSearchParams({ next })}`);
  return null;
}
