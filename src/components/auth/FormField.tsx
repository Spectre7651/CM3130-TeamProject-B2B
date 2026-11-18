import type { InputHTMLAttributes } from "react";

type FormFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  name: string;
  hint?: string;
};

export default function FormField({
  label,
  name,
  hint,
  ...input
}: FormFieldProps) {
  const hintId = hint ? `${name}-hint` : undefined;

  return (
    <div>
      <label
        htmlFor={name}
        className="text-brand-dark block text-sm font-semibold"
      >
        {label}
      </label>
      <input
        id={name}
        name={name}
        aria-describedby={hintId}
        className="border-brand/20 focus:border-brand focus:ring-brand/20 mt-1 block w-full rounded-md border bg-white px-3 py-2 shadow-sm transition outline-none focus:ring-4"
        {...input}
      />
      {hint && (
        <p id={hintId} className="text-foreground/60 mt-1 text-xs">
          {hint}
        </p>
      )}
    </div>
  );
}
