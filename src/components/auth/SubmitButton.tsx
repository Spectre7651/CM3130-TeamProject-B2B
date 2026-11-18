import type { ReactNode } from "react";

export default function SubmitButton({ children }: { children: ReactNode }) {
  return (
    <button
      type="submit"
      className="bg-brand hover:bg-brand-dark focus-visible:ring-brand/30 w-full rounded-md px-6 py-3 font-semibold text-white shadow-sm transition outline-none focus-visible:ring-4"
    >
      {children}
    </button>
  );
}
