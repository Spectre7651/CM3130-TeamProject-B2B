"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { usePathname, useSearchParams } from "next/navigation";

const NO_RETURN = ["/login", "/register"];
const DROP_PARAMS = ["notice", "error"];

export default function LoginLink({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  let href = "/login";
  if (!NO_RETURN.includes(pathname)) {
    const params = new URLSearchParams(searchParams);
    DROP_PARAMS.forEach((key) => params.delete(key));
    const query = params.toString();
    const next = query ? `${pathname}?${query}` : pathname;
    if (next !== "/") href = `/login?${new URLSearchParams({ next })}`;
  }

  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}
