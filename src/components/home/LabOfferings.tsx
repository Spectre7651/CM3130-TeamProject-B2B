import { Suspense } from "react";
import Link from "next/link";
import { getRobots, groupByModel } from "@/data/robots";

export default function LabOfferings() {
  return (
    <section className="bg-brand-light px-4 py-16">
      <div className="mx-auto max-w-6xl">
        <h2 className="text-brand-dark text-2xl font-bold sm:text-3xl">
          What the lab offers
        </h2>
        <p className="text-foreground/80 mt-2 max-w-2xl">
          Everything can be found on the{" "}
          <Link
            href="/equipment"
            className="text-brand font-semibold underline-offset-4 hover:underline"
          >
            Equipment page
          </Link>{" "}
          and booked once you have logged in.
        </p>

        <Suspense fallback={<OfferingsSkeleton />}>
          <Offerings />
        </Suspense>
      </div>
    </section>
  );
}

async function Offerings() {
  const models = groupByModel(await getRobots());

  if (models.length === 0) {
    return (
      <p className="text-foreground/70 mt-10">
        No equipment has been added to the lab yet.
      </p>
    );
  }

  return (
    <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {models.map((model) => (
        <li key={model.slug}>
          <Link
            href={`/equipment/${model.slug}`}
            className="border-brand block h-full rounded-lg border-t-4 bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
          >
            <h3 className="text-brand-dark text-lg font-semibold">
              {model.name}
            </h3>
            {model.description && (
              <p className="text-foreground/70 mt-2 line-clamp-3 text-sm">
                {model.description}
              </p>
            )}
            <p className="text-foreground/60 mt-4 text-xs font-semibold tracking-widest uppercase">
              {model.units} {model.units === 1 ? "unit" : "units"}
              {model.approvalNeeded && " · Approval required"}
            </p>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function OfferingsSkeleton() {
  return (
    <ul
      aria-hidden="true"
      className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
    >
      {Array.from({ length: 4 }, (_, i) => (
        <li
          key={i}
          className="border-brand h-36 animate-pulse rounded-lg border-t-4 bg-white p-6 shadow-sm"
        >
          <div className="bg-brand-light h-5 w-32 rounded" />
          <div className="bg-brand-light mt-3 h-4 w-full rounded" />
          <div className="bg-brand-light mt-2 h-4 w-2/3 rounded" />
        </li>
      ))}
    </ul>
  );
}
