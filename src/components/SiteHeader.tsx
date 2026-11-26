import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { logout } from "@/actions/auth";
import { getCurrentUser, isStaffRole } from "@/utils/auth";
import LoginLink from "@/components/LoginLink";
import NavDropdown from "@/components/NavDropdown";

export const navLinks = [
  { href: "/", label: "Home" },
  { href: "/equipment", label: "Equipment" },
  { href: "/projects", label: "Projects" },
  { href: "/contact", label: "Contact" },
];

const adminLinks = [
  { href: "/admin/bookings", label: "All bookings" },
  { href: "/admin/assets", label: "Asset info" },
];

export const accountLinks = [
  { href: "/bookings", label: "Your bookings" },
  { href: "/settings", label: "Settings" },
];

const navLinkClass =
  "hover:text-brand font-medium text-gray-700 transition-colors";
const dropdownItemClass =
  "hover:bg-brand-light w-full px-4 py-2 text-left text-gray-700";

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 bg-white shadow-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-4 py-4">
        <Link href="/" className="flex shrink-0 items-center gap-3">
          <span className="bg-brand rounded px-2 py-1 text-xl font-bold text-white">
            RGU
          </span>
          <span className="text-brand-dark text-lg font-semibold">
            Robotics Lab
          </span>
        </Link>

        <div className="flex items-center gap-6">
          {/* Desktop links */}
          <nav className="hidden gap-6 md:flex">
            {navLinks.map((link) => (
              <Link key={link.href} href={link.href} className={navLinkClass}>
                {link.label}
              </Link>
            ))}
          </nav>

          <Suspense fallback={<span className="w-16">&nbsp;</span>}>
            <AccountNav />
          </Suspense>

          {/* Mobile menu */}
          <NavDropdown
            label="Menu"
            className="md:hidden"
            buttonClassName="text-brand-dark rounded border px-3 py-1 font-medium"
          >
            <nav className="flex flex-col">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={dropdownItemClass}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </NavDropdown>
        </div>
      </div>
    </header>
  );
}

async function AccountNav() {
  await connection();
  const user = await getCurrentUser();

  if (!user) {
    return (
      <LoginLink className="bg-brand hover:bg-brand-dark rounded-md px-4 py-2 font-semibold text-white transition-colors">
        Log in
      </LoginLink>
    );
  }

  return (
    <div className="flex items-center gap-6">
      {isStaffRole(user.role) && (
        <NavDropdown label="Admin">
          {adminLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={dropdownItemClass}
            >
              {link.label}
            </Link>
          ))}
        </NavDropdown>
      )}

      <NavDropdown
        label={
          <span>
            Profile
            <span className="hidden font-normal opacity-70 lg:inline">
              {" "}
              ({user.email})
            </span>
          </span>
        }
      >
        <p className="truncate border-b px-4 pb-2 text-sm text-gray-500 lg:hidden">
          {user.email}
        </p>
        {accountLinks.map((link) => (
          <Link key={link.href} href={link.href} className={dropdownItemClass}>
            {link.label}
          </Link>
        ))}
        <form action={logout} className="mt-1 border-t pt-1">
          <button className={dropdownItemClass}>Log out</button>
        </form>
      </NavDropdown>
    </div>
  );
}
