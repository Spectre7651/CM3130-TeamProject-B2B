import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { cookies } from "next/headers";
import { createClient } from "@/utils/supabase/server";
import { logout } from "@/actions/auth";

export default function Home() {
  return (
    <main className="p-8">
      <h1>Robotics Lab Inventory</h1>
      <Suspense fallback={<p>Loading…</p>}>
        <AuthStatus />
      </Suspense>
    </main>
  );
}

async function AuthStatus() {
  await connection();
  const supabase = createClient(await cookies());
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return user ? (
    <div className="flex items-center gap-4">
      <p>Logged in as {user.email}</p>
      <form action={logout}>
        <button>Log out</button>
      </form>
    </div>
  ) : (
    <Link href="/login">Log in</Link>
  );
}
