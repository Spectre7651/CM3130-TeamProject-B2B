import { Suspense } from "react";
import { getRobots, groupByModel } from "@/data/robots";

export default function LabStats() {
  return (
    <section className="border-brand/10 border-b bg-white">
      <Suspense fallback={<StatsSkeleton />}>
        <Stats />
      </Suspense>
    </section>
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

