import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { signup } from "@/actions/auth";
import AuthCard from "@/components/auth/AuthCard";
import FormError from "@/components/auth/FormError";
import FormField from "@/components/auth/FormField";
import SubmitButton from "@/components/auth/SubmitButton";

export const metadata: Metadata = {
  title: "Create an account | RGU Robotics Lab",
};

export default function RegisterPage({ searchParams }: PageProps<"/register">) {
  return (
    <AuthCard
      eyebrow="Staff & students"
      title="Create an account"
      description="Register with your RGU email address to start booking lab equipment."
      footer={
        <>
          Already have an account?{" "}
          <Link
            href="/login"
            className="text-brand hover:text-accent font-semibold hover:underline"
          >
            Log in
          </Link>
        </>
      }
    >
      <Suspense fallback={null}>
        <FormError searchParams={searchParams} />
      </Suspense>

      <form action={signup} className="space-y-5">
        <FormField
          label="RGU email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="name@rgu.ac.uk"
          hint="Must be an @rgu.ac.uk address."
          title="Use your RGU email address (e.g. name@rgu.ac.uk)"
          pattern=".+@rgu\.ac\.uk"
          required
        />
        <FormField
          label="Password"
          name="password"
          type="password"
          autoComplete="new-password"
          hint="At least 6 characters."
          minLength={6}
          required
        />
        <FormField
          label="Confirm password"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          minLength={6}
          required
        />
        <SubmitButton>Create account</SubmitButton>
      </form>
    </AuthCard>
  );
}
