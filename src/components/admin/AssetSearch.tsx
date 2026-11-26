"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

const DEBOUNCE_MS = 250;

export default function AssetSearch() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const current = searchParams.get("q") ?? "";
  const [value, setValue] = useState(current);

  useEffect(() => {
    if (value.trim() === current) return;
    const timer = setTimeout(() => {
      const params = new URLSearchParams(searchParams);
      for (const key of ["q", "edit", "error", "notice"]) params.delete(key);
      if (value.trim()) params.set("q", value.trim());
      const query = params.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, {
        scroll: false,
      });
    }, DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [value, current, pathname, router, searchParams]);

  return (
    <form
      role="search"
      onSubmit={(e) => e.preventDefault()}
      className="w-full sm:max-w-sm"
    >
      <label htmlFor="asset-search" className="sr-only">
        Search assets
      </label>
      <input
        id="asset-search"
        type="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Search name, description, room or ID"
        className="focus:border-brand focus:ring-brand/30 w-full rounded border border-gray-300 bg-white px-3 py-2 shadow-sm focus:ring-2 focus:outline-none"
      />
    </form>
  );
}
