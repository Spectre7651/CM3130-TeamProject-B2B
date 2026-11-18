import type { ReactNode } from "react";

type AuthCardProps = {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
  footer: ReactNode;
};

export default function AuthCard({
  eyebrow,
  title,
  description,
  children,
  footer,
}: AuthCardProps) {
  return (
    <main className="bg-brand-light flex-1 px-4 py-16">
      <div className="border-brand mx-auto max-w-md rounded-lg border-t-4 bg-white p-8 shadow-sm">
        <p className="text-accent text-xs font-semibold tracking-widest uppercase">
          {eyebrow}
        </p>
        <h1 className="text-brand-dark mt-2 text-3xl font-bold">{title}</h1>
        <p className="text-foreground/70 mt-2">{description}</p>

        <div className="mt-8">{children}</div>

        <p className="text-foreground/70 border-brand/10 mt-8 border-t pt-6 text-sm">
          {footer}
        </p>
      </div>
    </main>
  );
}
