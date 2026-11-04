import Link from "next/link";
import { login } from "@/actions/auth";
import { Suspense } from "react";

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <form action={login} className="mx-auto flex max-w-sm flex-col gap-3 p-8">
      <h1 className="text-2xl font-bold">Login</h1>
      <Suspense fallback={null}>
        <ErrorMessage searchParams={searchParams} />
      </Suspense>
      <input name="email" type="email" placeholder="Email" required />
      <input name="password" type="password" placeholder="Password" required />
      <button className="rounded bg-blue-500 px-4 py-2 text-white hover:bg-blue-600">
        Login
      </button>
      <p>
        Don&apos;t have an account?{" "}
        <Link href="/register" className="text-blue-500 hover:underline">
          Register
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
