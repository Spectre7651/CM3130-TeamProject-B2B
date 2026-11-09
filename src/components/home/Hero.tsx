import Link from "next/link";

export default function Hero() {
  return (
    <section className="from-brand-dark to-brand relative overflow-hidden bg-gradient-to-br text-white">
      {/* Decorative grid pattern */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[linear-gradient(to_right,rgb(255_255_255/0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgb(255_255_255/0.06)_1px,transparent_1px)] bg-[size:40px_40px]"
      />

      <div className="relative mx-auto max-w-6xl px-4 py-20 sm:py-28">
        <p className="text-accent mb-4 text-sm font-semibold uppercase tracking-widest">
          School of Computing, Engineering &amp; Technology
        </p>
        <h1 className="max-w-3xl text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl">
          The RGU Robotics Lab
        </h1>
        <p className="mt-6 max-w-2xl text-lg text-white/80 sm:text-xl">
          A shared space for students and staff to build, test and learn with
          robotics hardware. Find the equipment you need, see what others are
          working on, and book time in the lab.
        </p>

        <div className="mt-10 flex flex-col gap-4 sm:flex-row">
          <Link
            href="/#equipment"
            className="bg-accent rounded-md px-6 py-3 text-center font-semibold text-white shadow-lg transition hover:brightness-110"
          >
            Browse equipment
          </Link>
          <Link
            href="/login"
            className="rounded-md border border-white/40 px-6 py-3 text-center font-semibold text-white transition hover:bg-white/10"
          >
            Log in to book
          </Link>
        </div>
      </div>
    </section>
  );
}
