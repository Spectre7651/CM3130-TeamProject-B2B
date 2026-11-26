import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Suspense } from "react";
import { changePassword } from "@/actions/auth";
import FormError from "@/components/auth/FormError";
import FormField from "@/components/auth/FormField";
import RequireLogin from "@/components/auth/RequireLogin";

export const metadata: Metadata = {
  title: "Settings | RGU Robotics Lab",
};

export default function SettingsPage({ searchParams }: PageProps<"/settings">) {
  return (
    <main className="bg-brand-light flex-1 px-4 py-12">
      <div className="mx-auto max-w-4xl">
        <h1 className="text-brand-dark text-3xl font-bold">Settings</h1>
        <p className="text-foreground/80 mt-2">Manage your account.</p>

        <Suspense fallback={null}>
          <RequireLogin next="/settings" />
        </Suspense>

        <div className="border-brand/10 mt-10 divide-y divide-gray-200 rounded-lg border bg-white shadow-sm">
          <SettingRow
            title="Password"
            description="Change the password you use to log in. You'll need your current password."
          >
            <Suspense fallback={null}>
              <FormError searchParams={searchParams} />
            </Suspense>
            <form action={changePassword} className="space-y-4">
              <FormField
                label="Current password"
                name="currentPassword"
                type="password"
                autoComplete="current-password"
                required
              />
              <FormField
                label="New password"
                name="password"
                type="password"
                autoComplete="new-password"
                hint="At least 6 characters."
                minLength={6}
                required
              />
              <FormField
                label="Confirm new password"
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                minLength={6}
                required
              />
              <button
                type="submit"
                className="bg-brand hover:bg-brand-dark focus-visible:ring-brand/30 rounded-md px-5 py-2 font-semibold text-white shadow-sm transition outline-none focus-visible:ring-4"
              >
                Update password
              </button>
            </form>
          </SettingRow>
        </div>
      </div>
    </main>
  );
}

function SettingRow({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="grid gap-6 p-6 md:grid-cols-3">
      <div>
        <h2 className="text-brand-dark font-semibold">{title}</h2>
        <p className="text-foreground/70 mt-1 text-sm">{description}</p>
      </div>
      <div className="max-w-md md:col-span-2">{children}</div>
    </section>
  );
}
