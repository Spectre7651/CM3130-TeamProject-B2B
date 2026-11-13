import Link from "next/link";
import { cacheLife } from "next/cache";
import { navLinks } from "@/components/SiteHeader";

const accountLinks = [
  { href: "/login", label: "Log in" },
  { href: "/register", label: "Create an account" },
];

export default function SiteFooter() {
  return (
    <footer className="bg-brand-dark mt-auto text-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:grid-cols-2 lg:grid-cols-4">
        {/* Brand */}
        <div className="lg:col-span-2">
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
          <h2 className="text-accent text-sm font-semibold uppercase tracking-widest">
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

        {/* Account + address */}
        <div>
          <h2 className="text-accent text-sm font-semibold uppercase tracking-widest">
            Account
          </h2>
          <ul className="mt-4 space-y-2">
            {accountLinks.map((link) => (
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
          <address className="mt-6 text-sm not-italic text-white/70">
            Robert Gordon University
            <br />
            Garthdee Road, Aberdeen
            <br />
            AB10 7GJ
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
