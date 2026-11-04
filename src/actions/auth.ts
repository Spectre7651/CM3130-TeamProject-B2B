"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { createClient } from "@/utils/supabase/server";
import { createAdminClient } from "@/utils/supabase/admin";

const EMAIL_REGEX = /^[A-Za-z0-9._%+-]+@rgu\.ac\.uk$/i;

export async function login(formData: FormData) {
  const supabase = createClient(await cookies());

  const { error } = await supabase.auth.signInWithPassword({
    email: formData.get("email") as string,
    password: formData.get("password") as string,
  });

  if (error) redirect(`/login?error=${encodeURIComponent(error.message)}`);

  revalidatePath("/", "layout"); // Clear cache showing user is logged out
  redirect("/");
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

  // TODO: Swap this out for normal supabase.signUp() once the email confirmation is setup or disabled.
  const adminSupabase = createAdminClient();

  const { error: createUserError } = await adminSupabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });

  if (createUserError) {
    redirect(`/register?error=${encodeURIComponent(createUserError.message)}`);
  }

  const supabase = createClient(await cookies());
  const { error: loginError } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  if (loginError)
    redirect(`/login?error=${encodeURIComponent(loginError.message)}`);

  revalidatePath("/", "layout");
  redirect("/");
}

export async function logout() {
  const supabase = createClient(await cookies());
  await supabase.auth.signOut();
  revalidatePath("/", "layout"); // Clear cache showing user is logged in
  redirect("/");
}
