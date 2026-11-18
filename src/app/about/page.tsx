import type { Metadata } from "next";
import { Suspense } from "react";
import { getRobots, groupByModel } from "@/data/robots";

const offerings = [
  {
    title: "Robots",
    description:
      "Mobile robots and robot arms for navigation, mapping and motion planning work.",
  },
  {
    title: "Microcontrollers",
    description:
      "Raspberry Pi and Arduino kits for prototyping, coursework and quick experiments.",
  },
  {
    title: "Sensors",
    description:
      "LiDAR and other sensors to give your projects a view of the world around them.",
  },
  {
    title: "Fabrication",
    description:
      "3D printers for making the brackets, chassis and mounts your build needs.",
  },
];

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
          <p className="text-accent mb-4 text-sm font-semibold tracking-widest uppercase">
            About the Lab
          </p>
          <h1 className="max-w-3xl text-3xl leading-tight font-bold sm:text-4xl lg:text-5xl">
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

      {/* Stats strip */}
      <section className="border-brand/10 border-b bg-white">
        <Suspense fallback={<StatsSkeleton />}>
          <Stats />
        </Suspense>
      </section>

      {/* What the lab offers */}
      <section className="bg-brand-light px-4 py-16">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-brand-dark text-2xl font-bold sm:text-3xl">
            What the lab offers
          </h2>
          <p className="text-foreground/80 mt-2 max-w-2xl">
            Equipment is grouped into four areas. Everything can be found on the
            Equipment page and booked once you have logged in.
          </p>

          <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {offerings.map((offering) => (
              <li
                key={offering.title}
                className="border-brand rounded-lg border-t-4 bg-white p-6 shadow-sm"
              >
                <h3 className="text-brand-dark text-lg font-semibold">
                  {offering.title}
                </h3>
                <p className="text-foreground/70 mt-2 text-sm">
                  {offering.description}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}

async function Stats() {
  const robots = await getRobots();
  const stats = [
    { label: "Types of equipment", value: groupByModel(robots).length },
    { label: "Units in the lab", value: robots.length },
    {
      label: "Approval required",
      value: robots.filter((robot) => robot.approval_needed).length,
    },
  ];

  return (
    <dl className="mx-auto grid max-w-6xl grid-cols-1 gap-6 px-4 py-8 sm:grid-cols-3">
      {stats.map((stat) => (
        <div key={stat.label} className="border-accent border-l-4 pl-4">
          <dt className="text-foreground/70 text-sm font-semibold tracking-widest uppercase">
            {stat.label}
          </dt>
          <dd className="text-brand-dark mt-1 text-3xl font-bold">
            {stat.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function StatsSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="mx-auto grid max-w-6xl grid-cols-1 gap-6 px-4 py-8 sm:grid-cols-3"
    >
      {Array.from({ length: 3 }, (_, i) => (
        <div
          key={i}
          className="border-accent h-16 animate-pulse border-l-4 pl-4"
        >
          <div className="bg-brand-light h-4 w-32 rounded" />
          <div className="bg-brand-light mt-3 h-8 w-12 rounded" />
        </div>
      ))}
    </div>
  );
}
