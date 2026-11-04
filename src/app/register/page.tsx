import Link from "next/link";
import { signup } from "@/actions/auth";
import { Suspense } from "react";

export default function RegisterPage({ searchParams }: PageProps<"/register">) {
  return (
    <form action={signup} className="mx-auto flex max-w-sm flex-col gap-3 p-8">
      <h1 className="text-2xl font-bold">Register</h1>
      <Suspense fallback={null}>
        <ErrorMessage searchParams={searchParams} />
      </Suspense>
      <input
        name="email"
        type="email"
        placeholder="Email"
        required
        title="Use your RGU email address (e.g. name@rgu.ac.uk)"
        pattern=".+@rgu\.ac\.uk"
      />
      <input
        name="password"
        type="password"
        placeholder="Password"
        required
        minLength={6}
      />
      <input
        name="confirmPassword"
        type="password"
        placeholder="Confirm password"
        required
        minLength={6}
      />
      <button className="rounded bg-blue-500 px-4 py-2 text-white hover:bg-blue-600">
        Register
      </button>
      <p>
        Already have an account?{" "}
        <Link href="/login" className="text-blue-500 hover:underline">
          Login
        </Link>
      </p>
    </form>
  );
}

async function ErrorMessage({
  searchParams,
}: {
  searchParams: PageProps<"/login">["searchParams"];
}) {
  const { error } = await searchParams;
  if (!error) return null;
  return <p className="text-red-500">{error}</p>;
}
