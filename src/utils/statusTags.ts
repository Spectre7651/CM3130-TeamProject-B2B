export type StatusTag = { key: string; value: true | string };

export const OUT_OF_SERVICE_KEYS = ["broken", "unavailable"];

export function parseTag(input: string): StatusTag | null {
  const colon = input.indexOf(":");
  const key = (colon === -1 ? input : input.slice(0, colon))
    .trim()
    .toLowerCase();
  if (!key) return null;
  const value = colon === -1 ? "" : input.slice(colon + 1).trim();
  return { key, value: value || true };
}

export function statusToTags(status: unknown): StatusTag[] {
  if (typeof status !== "object" || status === null || Array.isArray(status))
    return [];
  return Object.entries(status as Record<string, unknown>).flatMap(
    ([key, value]): StatusTag[] => {
      if (value === true) return [{ key, value: true }];
      if (value === false || value == null) return [];
      return [
        {
          key,
          value: typeof value === "string" ? value : JSON.stringify(value),
        },
      ];
    },
  );
}

export function tagsToStatus(tags: StatusTag[]): Record<string, true | string> {
  return Object.fromEntries(tags.map((t) => [t.key, t.value]));
}

export const tagLabel = (tag: StatusTag) =>
  tag.value === true ? tag.key : `${tag.key}: ${tag.value}`;
