import "server-only";
import { connection } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { isOutOfService } from "@/utils/booking";

export type HomeLocation = {
  room?: string;
  sublocation?: string;
};

/** One row of `public.robots`: a single physical unit. */
export type Robot = {
  id: string;
  name: string | null;
  description: string | null;
  approval_needed: boolean | null;
  current_status: unknown;
  home_location: HomeLocation | null;
};

/** Units of the same model grouped together for display. */
export type RobotModel = {
  /** URL-safe id built from the name, used for /equipment/[slug]. */
  slug: string;
  name: string;
  description: string | null;
  units: number;
  /** `public.robots.id` of every unit of this model. */
  ids: string[];
  /** Units that aren't marked broken/unavailable. */
  inService: number;
  approvalNeeded: boolean;
  locations: HomeLocation[];
};

/**
 * Every robot in the lab.
 */
export async function getRobots(): Promise<Robot[]> {
  await connection();

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    { auth: { persistSession: false } },
  );

  const { data, error } = await supabase
    .from("robots")
    .select(
      "id, name, description, approval_needed, current_status, home_location",
    )
    .order("name");

  if (error) throw new Error(`Could not load robots: ${error.message}`);
  return data;
}

export function groupByModel(robots: Robot[]): RobotModel[] {
  const models = new Map<string, RobotModel>();

  for (const robot of robots) {
    const name = robot.name?.trim() || "Unnamed robot";
    const model = models.get(name) ?? {
      slug: slugify(name),
      name,
      description: robot.description,
      units: 0,
      ids: [],
      inService: 0,
      approvalNeeded: false,
      locations: [],
    };

    model.units += 1;
    model.ids.push(robot.id);
    if (!isOutOfService(robot.current_status)) model.inService += 1;
    model.approvalNeeded ||= robot.approval_needed === true;

    const location = robot.home_location;
    if (
      location &&
      !model.locations.some(
        (l) =>
          l.room === location.room && l.sublocation === location.sublocation,
      )
    ) {
      model.locations.push(location);
    }

    models.set(name, model);
  }

  return [...models.values()];
}

export function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function getRobotModel(
  slug: string,
): Promise<RobotModel | undefined> {
  return groupByModel(await getRobots()).find((model) => model.slug === slug);
}

export function roomsFor(model: RobotModel): string[] {
  return [
    ...new Set(
      model.locations
        .map((location) => location.room)
        .filter((room): room is string => Boolean(room)),
    ),
  ];
}
