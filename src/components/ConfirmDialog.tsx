"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useFormStatus } from "react-dom";

export default function ConfirmDialog({
  open,
  title,
  confirmLabel,
  pendingLabel,
  tone = "primary",
  action,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  confirmLabel: string;
  pendingLabel: string;
  tone?: "primary" | "danger";
  action: (formData: FormData) => void | Promise<void>;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      aria-labelledby="confirm-dialog-title"
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-lg bg-transparent p-0 backdrop:bg-black/40"
    >
      <form
        action={action}
        className="border-accent rounded-lg border-t-4 bg-white p-6 shadow-lg"
      >
        <h2
          id="confirm-dialog-title"
          className="text-brand-dark text-lg font-semibold"
        >
          {title}
        </h2>
        <div className="text-foreground/80 mt-2 space-y-2 text-sm">
          {children}
        </div>
        <Buttons
          confirmLabel={confirmLabel}
          pendingLabel={pendingLabel}
          tone={tone}
          onCancel={onClose}
        />
      </form>
    </dialog>
  );
}

function Buttons({
  confirmLabel,
  pendingLabel,
  tone,
  onCancel,
}: {
  confirmLabel: string;
  pendingLabel: string;
  tone: "primary" | "danger";
  onCancel: () => void;
}) {
  const { pending } = useFormStatus();

  return (
    <div className="mt-6 flex flex-wrap justify-end gap-2">
      <button
        type="button"
        onClick={onCancel}
        disabled={pending}
        className="text-foreground/80 hover:bg-brand-light cursor-pointer rounded-md px-4 py-2 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60"
      >
        Cancel
      </button>
      <button
        type="submit"
        disabled={pending}
        autoFocus
        className={`cursor-pointer rounded-md px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors disabled:cursor-wait disabled:opacity-60 ${
          tone === "danger"
            ? "bg-accent hover:bg-accent/85"
            : "bg-brand hover:bg-brand-dark"
        }`}
      >
        {pending ? pendingLabel : confirmLabel}
      </button>
    </div>
  );
}
