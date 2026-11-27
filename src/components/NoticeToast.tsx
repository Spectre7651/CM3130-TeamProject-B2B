"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

// Server actions redirect with ?notice=<key> to show one of these once.
const notices: Record<string, string> = {
  "logged-out": "You have been logged out.",
  "password-changed": "Your password has been changed.",
  "booking-created": "Your booking is confirmed.",
  "booking-requested":
    "Booking requested. A technician needs to approve it before it's confirmed.",
  "asset-added": "Asset added.",
  "asset-saved": "Asset saved.",
  "asset-deleted": "Asset deleted.",
  "booking-approved": "Booking approved.",
  "booking-rejected": "Booking rejected.",
  "booking-returned": "Thanks, the equipment is marked as returned.",
};

const DISPLAY_MS = 4000;

export default function NoticeToast() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);

  const notice = searchParams.get("notice");
  const [seenNotice, setSeenNotice] = useState<string | null>(null);

  if (notice !== seenNotice) {
    setSeenNotice(notice);
    if (notice && notice in notices) setMessage(notices[notice]);
  }

  useEffect(() => {
    if (!notice) return;

    const params = new URLSearchParams(searchParams);
    params.delete("notice");
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, {
      scroll: false,
    });
  }, [notice, pathname, router, searchParams]);

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(null), DISPLAY_MS);
    return () => clearTimeout(timer);
  }, [message]);

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-4 bottom-4 z-60 flex justify-center sm:inset-x-auto sm:right-6 sm:bottom-6"
    >
      {message && (
        <div className="animate-toast-in border-accent text-brand-dark pointer-events-auto flex items-center gap-4 rounded-lg border-l-4 bg-white py-3 pr-3 pl-4 shadow-lg">
          <p className="font-medium">{message}</p>
          <button
            type="button"
            onClick={() => setMessage(null)}
            aria-label="Dismiss"
            className="text-foreground/50 hover:bg-brand-light hover:text-brand-dark rounded px-2 py-1 transition-colors"
          >
            &times;
          </button>
        </div>
      )}
    </div>
  );
}
