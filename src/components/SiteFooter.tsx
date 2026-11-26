import { Suspense } from "react";
import Link from "next/link";
import { cacheLife } from "next/cache";
import { connection } from "next/server";
import { logout } from "@/actions/auth";
import { getCurrentUser } from "@/utils/auth";
import { accountLinks, navLinks } from "@/components/SiteHeader";
import LoginLink from "@/components/LoginLink";

const footerLinkClass = "text-white/80 transition-colors hover:text-white";

export default function SiteFooter() {
  return (
    <footer className="bg-brand-dark mt-auto text-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:grid-cols-3 lg:grid-cols-5">
        {/* Brand */}
        <div className="sm:col-span-3 lg:col-span-2">
          <Link href="/" className="flex items-center gap-3">
            <span className="text-brand rounded bg-white px-2 py-1 text-xl font-bold">
              RGU
            </span>
            <span className="text-lg font-semibold">Robotics Lab</span>
          </Link>
          <p className="mt-4 max-w-sm text-white/70">
            Equipment, projects and bookings for students and staff in the
            School of Computing, Engineering &amp; Technology.
          </p>
        </div>

        {/* Lab links */}
        <nav aria-label="Footer">
          <h2 className="text-accent text-sm font-semibold tracking-widest uppercase">
            The Lab
          </h2>
          <ul className="mt-4 space-y-2">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-white/80 transition-colors hover:text-white"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Account */}
        <div>
          <h2 className="text-accent text-sm font-semibold tracking-widest uppercase">
            Account
          </h2>
          <Suspense fallback={<ul className="mt-4 h-14" />}>
            <AccountLinks />
          </Suspense>
        </div>

        {/* Address */}
        <div>
          <h2 className="text-accent text-sm font-semibold tracking-widest uppercase">
            Find us
          </h2>
          <address className="mt-4 space-y-2 text-white/80 not-italic">
            <span className="block">Robert Gordon University</span>
            <span className="block">Garthdee Road, Aberdeen</span>
            <span className="block">AB10 7GJ</span>
          </address>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-sm text-white/60 sm:flex-row sm:justify-between">
          <p>
            &copy; <CopyrightYear /> Robert Gordon University Robotics Lab
          </p>
          <p>CM3130 Team Project</p>
        </div>
      </div>
    </footer>
  );
}

// cacheComponents is enabled, so the current date must be read inside a
// cache boundary rather than during prerender.
async function CopyrightYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

async function AccountLinks() {
  await connection();
  const user = await getCurrentUser();

  if (user) {
    return (
      <ul className="mt-4 space-y-2">
        <li className="text-sm break-all text-white/60">{user.email}</li>
        {accountLinks.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className={footerLinkClass}>
              {link.label}
            </Link>
          </li>
        ))}
        <li>
          <form action={logout}>
            <button className={footerLinkClass}>Log out</button>
          </form>
        </li>
      </ul>
    );
  }

  return (
    <ul className="mt-4 space-y-2">
      <li>
        <LoginLink className={footerLinkClass}>Log in</LoginLink>
      </li>
      <li>
        <Link href="/register" className={footerLinkClass}>
          Create an account
        </Link>
      </li>
    </ul>
  );
}
