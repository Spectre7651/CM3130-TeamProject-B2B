import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import {
  getRobots,
  groupByModel,
  roomsFor,
  type RobotModel,
} from "@/data/robots";

export const metadata: Metadata = {
  title: "Equipment | RGU Robotics Lab",
  description: "Robots and kits available to borrow from the RGU Robotics Lab.",
};

export default function EquipmentPage() {
  return (
    <main className="bg-brand-light flex-1 px-4 py-12">
      <div className="mx-auto max-w-6xl">
        <h1 className="text-brand-dark text-3xl font-bold">Equipment</h1>
        <p className="text-foreground/80 mt-2 max-w-2xl">
          Browse the robots and development kits available in the lab.
        </p>

        <Suspense fallback={<ListSkeleton />}>
          <EquipmentList />
        </Suspense>
      </div>
    </main>
  );
}

async function EquipmentList() {
  const models = groupByModel(await getRobots());

  if (models.length === 0) {
    return (
      <p className="border-brand text-foreground/70 mt-10 rounded-lg border-l-4 bg-white p-6 shadow-sm">
        No equipment has been listed yet. Check back soon.
      </p>
    );
  }

  return (
    <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {models.map((model) => (
        <EquipmentCard key={model.slug} model={model} />
      ))}
    </ul>
  );
}

function ListSkeleton() {
  return (
    <ul
      aria-hidden="true"
      className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
    >
      {Array.from({ length: 6 }, (_, i) => (
        <li
          key={i}
          className="border-brand h-44 animate-pulse rounded-lg border-t-4 bg-white shadow-sm"
        />
      ))}
    </ul>
  );
}

function EquipmentCard({ model }: { model: RobotModel }) {
  const rooms = roomsFor(model);

  return (
    <li>
      <Link
        href={`/equipment/${model.slug}`}
        className="group border-brand focus-visible:ring-brand/30 flex h-full flex-col rounded-lg border-t-4 bg-white p-6 shadow-sm transition outline-none hover:-translate-y-0.5 hover:shadow-md focus-visible:ring-4"
      >
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-brand-dark group-hover:text-brand text-lg font-semibold transition-colors">
            {model.name}
          </h2>
          {model.approvalNeeded && (
            <span className="bg-accent/10 text-accent mt-0.5 rounded-full px-2 py-0.5 text-xs font-semibold whitespace-nowrap">
              Approval needed
            </span>
          )}
        </div>
        {model.description && (
          <p className="text-foreground/70 mt-2 text-sm">{model.description}</p>
        )}

        <div className="mt-auto flex items-end justify-between gap-4 pt-4">
          <dl className="text-foreground/70 flex gap-6 text-xs">
            <div>
              <dt className="font-semibold uppercase">Units</dt>
              <dd className="text-brand-dark text-base font-semibold">
                {model.units}
              </dd>
            </div>
            <div>
              <dt className="font-semibold uppercase">Room</dt>
              <dd className="text-brand-dark text-base font-semibold">
                {rooms.length > 0 ? rooms.join(", ") : "Ask a technician"}
              </dd>
            </div>
          </dl>

          {/* Visual cue only: the whole card is the link. */}
          <span
            aria-hidden="true"
            className="bg-brand group-hover:bg-brand-dark rounded-md px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors"
          >
            Book &rarr;
          </span>
        </div>
      </Link>
    </li>
  );
}
