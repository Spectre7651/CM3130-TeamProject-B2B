import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { cookies } from "next/headers";
import { createClient } from "@/utils/supabase/server";
import { logout } from "@/actions/auth";

export const navLinks = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About the Lab" },
  { href: "/equipment", label: "Equipment" },
  { href: "/book", label: "Book" },
  { href: "/projects", label: "Projects" },
  { href: "/contact", label: "Contact" },
];

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 shadow-sm">
      {/* Utility bar */}
      <div className="bg-brand-dark text-sm text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-2">
          <span className="hidden sm:inline">
            Robert Gordon University &middot; School of Computing, Engineering
            &amp; Technology
          </span>
          <Suspense fallback={<span className="opacity-70">&nbsp;</span>}>
            <AuthStatus />
          </Suspense>
        </div>
      </div>

      {/* Main navigation */}
      <div className="bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <Link href="/" className="flex items-center gap-3">
            <span className="bg-brand rounded px-2 py-1 text-xl font-bold text-white">
              RGU
            </span>
            <span className="text-brand-dark text-lg font-semibold">
              Robotics Lab
            </span>
          </Link>

          {/* Desktop links */}
          <nav className="hidden gap-6 md:flex">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="hover:text-brand font-medium text-gray-700 transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Mobile menu (no JavaScript needed) */}
          <details className="relative md:hidden">
            <summary className="text-brand-dark cursor-pointer list-none rounded border px-3 py-1 font-medium">
              Menu
            </summary>
            <nav className="absolute right-0 mt-2 flex w-48 flex-col rounded border bg-white py-2 shadow-lg">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="hover:bg-brand-light px-4 py-2 text-gray-700"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}

async function AuthStatus() {
  await connection();
  const supabase = createClient(await cookies());
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return user ? (
    <div className="ml-auto flex items-center gap-4">
      <span className="hidden opacity-80 sm:inline">{user.email}</span>
      <form action={logout}>
        <button className="underline-offset-4 hover:underline">Log out</button>
      </form>
    </div>
  ) : (
    <Link href="/login" className="ml-auto underline-offset-4 hover:underline">
      Staff &amp; student log in
    </Link>
  );
}
