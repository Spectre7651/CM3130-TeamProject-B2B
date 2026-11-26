import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { getRobotModel, roomsFor } from "@/data/robots";
import { createClient } from "@/utils/supabase/server";
import BookingForm from "@/components/equipment/BookingForm";

export async function generateMetadata({
  params,
}: PageProps<"/equipment/[slug]">): Promise<Metadata> {
  const model = await getRobotModel((await params).slug);
  return {
    title: model
      ? `Book ${model.name} | RGU Robotics Lab`
      : "Equipment | RGU Robotics Lab",
  };
}

export default function EquipmentItemPage({
  params,
  searchParams,
}: PageProps<"/equipment/[slug]">) {
  return (
    <main className="bg-brand-light flex-1 px-4 py-12">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/equipment"
          className="text-brand hover:text-accent text-sm font-semibold hover:underline"
        >
          &larr; All equipment
        </Link>

        <Suspense fallback={<ItemSkeleton />}>
          <ItemDetails params={params} />
        </Suspense>

        <Suspense fallback={<PanelSkeleton />}>
          <BookingPanel params={params} searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}

async function ItemDetails({
  params,
}: {
  params: PageProps<"/equipment/[slug]">["params"];
}) {
  const model = await getRobotModel((await params).slug);
  if (!model) notFound();

  const rooms = roomsFor(model);

  return (
    <div className="border-brand mt-4 rounded-lg border-t-4 bg-white p-8 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h1 className="text-brand-dark text-3xl font-bold">{model.name}</h1>
        {model.approvalNeeded && (
          <span className="bg-accent/10 text-accent mt-1 rounded-full px-3 py-1 text-sm font-semibold whitespace-nowrap">
            Approval needed
          </span>
        )}
      </div>
      {model.description && (
        <p className="text-foreground/70 mt-2 text-lg">{model.description}</p>
      )}

      <dl className="text-foreground/70 mt-6 flex gap-10 text-xs">
        <div>
          <dt className="font-semibold uppercase">Units</dt>
          <dd className="text-brand-dark text-2xl font-bold">{model.units}</dd>
        </div>
        <div>
          <dt className="font-semibold uppercase">Room</dt>
          <dd className="text-brand-dark text-2xl font-bold">
            {rooms.length > 0 ? rooms.join(", ") : "Ask a technician"}
          </dd>
        </div>
      </dl>
    </div>
  );
}

function ItemSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="border-brand mt-4 animate-pulse rounded-lg border-t-4 bg-white p-8 shadow-sm"
    >
      <div className="bg-brand-light h-9 w-2/3 rounded" />
      <div className="bg-brand-light mt-4 h-5 w-1/2 rounded" />
      <div className="mt-6 flex gap-10">
        <div className="bg-brand-light h-12 w-16 rounded" />
        <div className="bg-brand-light h-12 w-24 rounded" />
      </div>
    </div>
  );
}

async function BookingPanel({
  params,
  searchParams,
}: {
  params: PageProps<"/equipment/[slug]">["params"];
  searchParams: PageProps<"/equipment/[slug]">["searchParams"];
}) {
  await connection();
  const supabase = createClient(await cookies());
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    const { slug } = await params;
    const loginHref = `/login?${new URLSearchParams({ next: `/equipment/${slug}` })}`;

    return (
      <section className="border-accent mt-6 flex flex-col gap-4 rounded-lg border-l-4 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-brand-dark text-lg font-semibold">
            Log in to book
          </h2>
          <p className="text-foreground/70 mt-1">
            You need an RGU staff or student account to book lab equipment.
          </p>
        </div>
        <div className="flex shrink-0 flex-col gap-2 sm:items-end">
          <Link
            href={loginHref}
            className="bg-brand hover:bg-brand-dark rounded-md px-6 py-3 text-center font-semibold text-white shadow-sm transition-colors"
          >
            Log in
          </Link>
          <Link
            href="/register"
            className="text-brand hover:text-accent text-center text-sm font-semibold hover:underline"
          >
            Create an account
          </Link>
        </div>
      </section>
    );
  }

  const { slug } = await params;
  const model = await getRobotModel(slug);
  if (!model) notFound();

  if (model.inService === 0) {
    return (
      <section className="border-accent mt-6 rounded-lg border-l-4 bg-white p-6 shadow-sm">
        <h2 className="text-brand-dark text-lg font-semibold">
          Currently out of service
        </h2>
        <p className="text-foreground/70 mt-1">
          This equipment can&apos;t be booked right now. Ask a technician for
          more information.
        </p>
      </section>
    );
  }

  const query = await searchParams;
  const str = (key: string) =>
    typeof query[key] === "string" ? query[key] : undefined;

  return (
    <section className="border-accent mt-6 rounded-lg border-l-4 bg-white p-6 shadow-sm">
      <h2 className="text-brand-dark text-lg font-semibold">
        Book this equipment
      </h2>
      <BookingForm
        slug={slug}
        units={model.units}
        inService={model.inService}
        error={str("error")}
        values={{
          start: str("start"),
          end: str("end"),
          count: str("count"),
          purpose: str("purpose"),
        }}
      />
    </section>
  );
}

function PanelSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="border-accent mt-6 h-28 animate-pulse rounded-lg border-l-4 bg-white shadow-sm"
    />
  );
}
