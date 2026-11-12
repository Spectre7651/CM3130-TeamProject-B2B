import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About the Lab | RGU Robotics Lab",
  description: "What the RGU Robotics Lab is, who it is for and how to use it.",
};

export default function AboutPage() {
  return (
    <main className="flex-1">
      <section className="from-brand-dark to-brand relative overflow-hidden bg-gradient-to-br text-white">
        {/* Decorative grid pattern, matching the home page hero */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(to_right,rgb(255_255_255/0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgb(255_255_255/0.06)_1px,transparent_1px)] bg-[size:40px_40px]"
        />

        <div className="relative mx-auto max-w-6xl px-4 py-16 sm:py-20">
          <p className="text-accent mb-4 text-sm font-semibold uppercase tracking-widest">
            About the Lab
          </p>
          <h1 className="max-w-3xl text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl">
            A hands-on space for robotics at RGU
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-white/80">
            The Robotics Lab is part of the School of Computing, Engineering
            &amp; Technology. It gives students and staff access to robots,
            microcontrollers, sensors and fabrication tools for coursework,
            research and personal projects.
          </p>
        </div>
      </section>
    </main>
  );
}
