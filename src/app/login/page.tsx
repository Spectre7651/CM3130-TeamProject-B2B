import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { login } from "@/actions/auth";
import AuthCard from "@/components/auth/AuthCard";
import FormError from "@/components/auth/FormError";
import FormField from "@/components/auth/FormField";
import SubmitButton from "@/components/auth/SubmitButton";

export const metadata: Metadata = {
  title: "Log in | RGU Robotics Lab",
};

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <AuthCard
      eyebrow="Staff & students"
      title="Log in"
      description="Sign in with your RGU account to book equipment."
      footer={
        <>
          Don&apos;t have an account?{" "}
          <Link
            href="/register"
            className="text-brand hover:text-accent font-semibold hover:underline"
          >
            Create one
          </Link>
        </>
      }
    >
      <Suspense fallback={null}>
        <FormError searchParams={searchParams} />
      </Suspense>

      <form action={login} className="space-y-5">
        <Suspense fallback={null}>
          <NextField searchParams={searchParams} />
        </Suspense>
        <FormField
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="name@rgu.ac.uk"
          required
        />
        <FormField
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
        <SubmitButton>Log in</SubmitButton>
      </form>
    </AuthCard>
  );
}

// Carries ?next= through the form so logging in returns to where you were.
async function NextField({
  searchParams,
}: {
  searchParams: PageProps<"/login">["searchParams"];
}) {
  const { next } = await searchParams;
  if (typeof next !== "string") return null;
  return <input type="hidden" name="next" value={next} />;
}
