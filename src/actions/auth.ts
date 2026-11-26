"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { createClient } from "@/utils/supabase/server";

const EMAIL_REGEX = /^[A-Za-z0-9._%+-]+@rgu\.ac\.uk$/i;

function safeNext(value: FormDataEntryValue | null): string {
  if (typeof value !== "string") return "/";
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\"))
    return "/";
  return value;
}

export async function login(formData: FormData) {
  const next = safeNext(formData.get("next"));
  const supabase = createClient(await cookies());

  const { error } = await supabase.auth.signInWithPassword({
    email: formData.get("email") as string,
    password: formData.get("password") as string,
  });

  if (error) {
    const params = new URLSearchParams({ error: error.message });
    if (next !== "/") params.set("next", next);
    redirect(`/login?${params}`);
  }

  revalidatePath("/", "layout"); // Clear cache showing user is logged out
  redirect(next);
}

export async function signup(formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const confirm = formData.get("confirmPassword") as string;

  if (password !== confirm) {
    redirect("/register?error=Passwords%20do%20not%20match");
  }

  if (EMAIL_REGEX.test(email) === false) {
    redirect("/register?error=Invalid%20email%20address");
  }

  const supabase = createClient(await cookies());
  const { error: signUpError } = await supabase.auth.signUp({
    email,
    password,
  });
  if (signUpError)
    redirect(`/login?error=${encodeURIComponent(signUpError.message)}`);

  revalidatePath("/", "layout");
  redirect("/");
}

export async function logout() {
  const supabase = createClient(await cookies());
  await supabase.auth.signOut();
  revalidatePath("/", "layout"); // Clear cache showing user is logged in
  redirect("/?notice=logged-out");
}

export async function changePassword(formData: FormData) {
  const current = formData.get("currentPassword") as string;
  const password = formData.get("password") as string;
  const confirm = formData.get("confirmPassword") as string;

  const fail = (message: string): never =>
    redirect(`/settings?${new URLSearchParams({ error: message })}`);

  const supabase = createClient(await cookies());
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user?.email) redirect("/login?next=/settings");

  if (password !== confirm) fail("New passwords do not match");
  if (password === current)
    fail("New password must be different from your current one");

  // Supabase wont check password so we check it by attempting to sign in with it.
  const { error: verifyError } = await supabase.auth.signInWithPassword({
    email: user.email,
    password: current,
  });
  if (verifyError) fail("Current password is incorrect");

  const { error } = await supabase.auth.updateUser({ password });
  if (error) fail(error.message);

  redirect("/settings?notice=password-changed");
}
