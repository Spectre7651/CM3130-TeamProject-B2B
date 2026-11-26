import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { createAsset, deleteAsset, updateAsset } from "@/actions/assets";
import AssetSearch from "@/components/admin/AssetSearch";
import ConfirmButton from "@/components/admin/ConfirmButton";
import TagInput from "@/components/admin/TagInput";
import FormError from "@/components/auth/FormError";
import RequireStaff from "@/components/auth/RequireStaff";
import type { HomeLocation } from "@/data/robots";
import { isOutOfService } from "@/utils/booking";
import {
  OUT_OF_SERVICE_KEYS,
  statusToTags,
  tagLabel,
} from "@/utils/statusTags";
import { createClient } from "@/utils/supabase/server";

export const metadata: Metadata = {
  title: "Assets | RGU Robotics Lab",
};

type Asset = {
  id: string;
  name: string | null;
  description: string | null;
  approval_needed: boolean | null;
  current_status: unknown;
  desired_status: unknown;
  home_location: HomeLocation | null;
};

type ModelStats = {
  name: string;
  upcoming: number;
  past: number;
  units_booked_now: number;
  unique_bookers: number;
};

const NO_MODEL_STATS: Omit<ModelStats, "name"> = {
  upcoming: 0,
  past: 0,
  units_booked_now: 0,
  unique_bookers: 0,
};

type Stats = {
  robot_id: string;
  upcoming: number;
  past: number;
  booked_now: boolean;
  unique_bookers: number;
};

const NO_STATS: Omit<Stats, "robot_id"> = {
  upcoming: 0,
  past: 0,
  booked_now: false,
  unique_bookers: 0,
};

const inputClass =
  "focus:border-brand focus:ring-brand/30 w-full rounded border border-gray-300 bg-white px-3 py-2 focus:ring-2 focus:outline-none";
const labelClass = "text-brand-dark mb-1 block text-sm font-semibold";
const primaryButton =
  "bg-brand hover:bg-brand-dark rounded px-5 py-2 font-semibold text-white transition-colors";

export default function AssetsPage({
  searchParams,
}: PageProps<"/admin/assets">) {
  return (
    <main className="bg-brand-light flex-1 px-4 py-12">
      <div className="mx-auto max-w-6xl">
        <Suspense fallback={null}>
          <RequireStaff />
        </Suspense>

        <h1 className="text-brand-dark text-3xl font-bold">Assets</h1>
        <p className="text-foreground/80 mt-2">
          Every model and unit in the lab, with its booking activity.
        </p>

        <div className="mt-8">
          <Suspense fallback={null}>
            <FormError searchParams={searchParams} />
          </Suspense>
        </div>

        <details className="rounded-lg bg-white shadow-sm">
          <summary className="text-brand-dark cursor-pointer px-6 py-4 font-semibold">
            + Add asset
          </summary>
          <form action={createAsset} className="border-t px-6 py-6">
            <AssetFields />
            <div className="mt-5 flex flex-wrap items-end gap-4">
              <div className="w-32">
                <label htmlFor="new-units" className={labelClass}>
                  Units to add
                </label>
                <input
                  id="new-units"
                  name="units"
                  type="number"
                  min={1}
                  max={50}
                  defaultValue={1}
                  className={inputClass}
                />
              </div>
              <button className={primaryButton}>Add asset</button>
            </div>
          </form>
        </details>

        <Suspense fallback={<ListSkeleton />}>
          <AssetList searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}

async function AssetList({
  searchParams,
}: {
  searchParams: PageProps<"/admin/assets">["searchParams"];
}) {
  await connection();
  const supabase = createClient(await cookies());

  const [
    { data: assets, error },
    { data: unitStatsData },
    { data: modelStatsData },
    query,
  ] = await Promise.all([
    supabase
      .from("robots")
      .select(
        "id, name, description, approval_needed, current_status, desired_status, home_location",
      )
      .order("name")
      .order("created_at")
      .returns<Asset[]>(),
    supabase.rpc("robot_booking_stats"),
    supabase.rpc("robot_model_booking_stats"),
    searchParams,
  ]);

  if (error)
    return (
      <p className="mt-8 rounded bg-white p-6 text-red-700 shadow-sm">
        Could not load assets: {error.message}
      </p>
    );

  const unitStats = (unitStatsData ?? []) as Stats[];
  const statsById = new Map(unitStats.map((s) => [s.robot_id, s]));
  const statsByName = new Map(
    ((modelStatsData ?? []) as ModelStats[]).map((s) => [s.name, s]),
  );

  const edit = typeof query.edit === "string" ? query.edit : undefined;
  const q = typeof query.q === "string" ? query.q.trim().toLowerCase() : "";
  const groups = groupByName(assets.filter((a) => matches(a, q)));

  const outOfService = assets.filter((a) =>
    isOutOfService(a.current_status),
  ).length;
  const bookedNow = unitStats.filter((s) => s.booked_now).length;

  return (
    <>
      <dl className="mt-8 grid grid-cols-2 gap-4 sm:max-w-2xl sm:grid-cols-4">
        <Summary label="Models" value={groupByName(assets).length} />
        <Summary label="Units" value={assets.length} />
        <Summary label="Out of service" value={outOfService} />
        <Summary label="Booked now" value={bookedNow} />
      </dl>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <AssetSearch />
        {q && (
          <p className="text-foreground/70 text-sm">
            {groups.reduce((n, g) => n + g.units.length, 0)} matching unit
            {groups.reduce((n, g) => n + g.units.length, 0) === 1 ? "" : "s"}
          </p>
        )}
      </div>

      {groups.length === 0 ? (
        <p className="text-foreground/70 mt-6 rounded-lg bg-white p-6 shadow-sm">
          {q ? "No assets match your search." : "No assets yet. Add one above."}
        </p>
      ) : (
        <ul className="mt-6 space-y-4">
          {groups.map((group) => (
            <ModelGroup
              key={group.name}
              group={group}
              stats={statsByName.get(group.name) ?? NO_MODEL_STATS}
              unitStats={statsById}
              edit={edit}
            />
          ))}
        </ul>
      )}
    </>
  );
}

type Group = { name: string; units: Asset[] };

function groupByName(assets: Asset[]): Group[] {
  const groups = new Map<string, Asset[]>();
  for (const asset of assets) {
    const key = asset.name ?? "";
    groups.set(key, [...(groups.get(key) ?? []), asset]);
  }
  return [...groups].map(([name, units]) => ({ name, units }));
}

function matches(asset: Asset, q: string) {
  if (!q) return true;
  return [
    asset.id,
    asset.name,
    asset.description,
    asset.home_location?.room,
    asset.home_location?.sublocation,
  ].some((v) => v?.toLowerCase().includes(q));
}

function Summary({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg bg-white px-4 py-3 shadow-sm">
      <dt className="text-foreground/60 text-xs font-semibold uppercase">
        {label}
      </dt>
      <dd className="text-brand-dark text-2xl font-bold">{value}</dd>
    </div>
  );
}

function ModelGroup({
  group,
  stats,
  unitStats,
  edit,
}: {
  group: Group;
  stats: Omit<ModelStats, "name">;
  unitStats: Map<string, Stats>;
  edit?: string;
}) {
  const { units } = group;
  const outOfService = units.filter((u) =>
    isOutOfService(u.current_status),
  ).length;
  const description = units.find((u) => u.description)?.description;

  return (
    <li className="rounded-lg bg-white shadow-sm">
      <div className="grid gap-4 p-6 md:grid-cols-[1fr_auto]">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-brand-dark text-xl font-semibold">
              {group.name || "Unnamed"}
            </h2>
            <span className="text-foreground/60 text-sm">
              {units.length} unit{units.length === 1 ? "" : "s"}
            </span>
            {stats.units_booked_now > 0 && (
              <Badge tone="brand">{stats.units_booked_now} booked now</Badge>
            )}
            {outOfService > 0 && (
              <Badge tone="red">{outOfService} out of service</Badge>
            )}
            {units.some((u) => u.approval_needed) && (
              <Badge tone="accent">Approval needed</Badge>
            )}
          </div>
          {description && (
            <p className="text-foreground/70 mt-1">{description}</p>
          )}
        </div>

        <dl className="grid grid-cols-3 gap-6 text-center">
          <Stat label="Upcoming" value={stats.upcoming} />
          <Stat label="Past" value={stats.past} />
          <Stat label="Bookers" value={stats.unique_bookers} />
        </dl>
      </div>

      <ul className="divide-y border-t">
        {units.map((unit, i) => (
          <UnitRow
            key={unit.id}
            index={i + 1}
            asset={unit}
            stats={unitStats.get(unit.id) ?? NO_STATS}
            open={edit === unit.id}
          />
        ))}
      </ul>
    </li>
  );
}

function UnitRow({
  asset,
  index,
  stats,
  open,
}: {
  asset: Asset;
  index: number;
  stats: Omit<Stats, "robot_id">;
  open: boolean;
}) {
  const tags = statusToTags(asset.current_status);
  const location = [asset.home_location?.room, asset.home_location?.sublocation]
    .filter(Boolean)
    .join(" · ");

  return (
    <li id={`asset-${asset.id}`} className="scroll-mt-28">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 px-6 py-3">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
          <span className="text-brand-dark font-semibold">Unit {index}</span>
          <span className="text-foreground/60 truncate text-sm">
            {location || "No location set"}
          </span>
          {stats.booked_now && <Badge tone="brand">Booked now</Badge>}
          {tags.map((tag) => (
            <Badge
              key={tag.key}
              tone={
                OUT_OF_SERVICE_KEYS.includes(tag.key) && tag.value === true
                  ? "red"
                  : "grey"
              }
            >
              {tagLabel(tag)}
            </Badge>
          ))}
        </div>
        <p className="text-foreground/70 text-sm">
          {stats.upcoming} upcoming · {stats.past} past · {stats.unique_bookers}{" "}
          booker{stats.unique_bookers === 1 ? "" : "s"}
        </p>
      </div>

      <details open={open} className="px-6 pb-3">
        <summary className="text-brand cursor-pointer text-sm font-semibold">
          Edit
        </summary>
        <div className="pt-4 pb-3">
          <form action={updateAsset}>
            <input type="hidden" name="id" value={asset.id} />
            <AssetFields asset={asset} />
            <button className={`${primaryButton} mt-5`}>Save changes</button>
          </form>

          <form
            action={deleteAsset}
            className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t pt-4"
          >
            <input type="hidden" name="id" value={asset.id} />
            <p className="text-foreground/60 text-xs">ID: {asset.id}</p>
            <ConfirmButton
              message={`Delete "${asset.name}"? This can't be undone.`}
              className="rounded border border-red-300 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"
            >
              Delete asset
            </ConfirmButton>
          </form>
        </div>
      </details>
    </li>
  );
}

function AssetFields({ asset }: { asset?: Asset }) {
  const id = asset?.id ?? "new";
  const field = (name: string) => `${id}-${name}`;

  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <div>
        <label htmlFor={field("name")} className={labelClass}>
          Name
        </label>
        <input
          id={field("name")}
          name="name"
          required
          defaultValue={asset?.name ?? ""}
          className={inputClass}
        />
      </div>
      <div>
        <label htmlFor={field("description")} className={labelClass}>
          Description
        </label>
        <input
          id={field("description")}
          name="description"
          defaultValue={asset?.description ?? ""}
          className={inputClass}
        />
      </div>
      <div>
        <label htmlFor={field("room")} className={labelClass}>
          Room
        </label>
        <input
          id={field("room")}
          name="room"
          placeholder="e.g. N426"
          defaultValue={asset?.home_location?.room ?? ""}
          className={inputClass}
        />
      </div>
      <div>
        <label htmlFor={field("sublocation")} className={labelClass}>
          Where in the room
        </label>
        <input
          id={field("sublocation")}
          name="sublocation"
          placeholder="e.g. Top of filing cabinet"
          defaultValue={asset?.home_location?.sublocation ?? ""}
          className={inputClass}
        />
      </div>
      <StatusField
        id={field("current_status")}
        name="current_status"
        label="Current status"
        value={asset?.current_status}
      />
      <StatusField
        id={field("desired_status")}
        name="desired_status"
        label="Desired status"
        value={asset?.desired_status}
      />
      <label className="flex items-center gap-2 sm:col-span-2">
        <input
          type="checkbox"
          name="approval_needed"
          defaultChecked={asset?.approval_needed === true}
          className="accent-brand size-4"
        />
        <span className="text-brand-dark text-sm font-semibold">
          Bookings need approval
        </span>
      </label>
    </div>
  );
}

function StatusField({
  id,
  name,
  label,
  value,
}: {
  id: string;
  name: string;
  label: string;
  value: unknown;
}) {
  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      <TagInput
        id={id}
        name={name}
        defaultTags={statusToTags(value)}
        suggestions={OUT_OF_SERVICE_KEYS}
      />
      <p className="text-foreground/60 mt-1 text-xs">
        Press Enter to add. Use <code>key:value</code> for text, e.g.{" "}
        <code>charge:charging</code>. <code>broken</code> or{" "}
        <code>unavailable</code> stops it being booked.
      </p>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <dt className="text-foreground/60 text-xs font-semibold uppercase">
        {label}
      </dt>
      <dd className="text-brand-dark text-xl font-bold">{value}</dd>
    </div>
  );
}

const badgeTones = {
  brand: "bg-brand/10 text-brand",
  accent: "bg-accent/10 text-accent",
  red: "bg-red-100 text-red-700",
  grey: "bg-gray-100 text-gray-700",
};

function Badge({
  tone,
  children,
}: {
  tone: keyof typeof badgeTones;
  children: ReactNode;
}) {
  return (
    <span
      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${badgeTones[tone]}`}
    >
      {children}
    </span>
  );
}

function ListSkeleton() {
  return (
    <ul aria-hidden="true" className="mt-8 space-y-4">
      {Array.from({ length: 4 }, (_, i) => (
        <li
          key={i}
          className="h-28 animate-pulse rounded-lg bg-white shadow-sm"
        />
      ))}
    </ul>
  );
}
