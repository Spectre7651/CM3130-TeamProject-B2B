type SearchParams = Promise<Record<string, string | string[] | undefined>>;

// Server actions redirect back with ?error=<message> when something fails.
export default async function FormError({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const { error } = await searchParams;
  if (typeof error !== "string" || !error) return null;

  return (
    <p
      role="alert"
      className="border-accent bg-accent/5 text-brand-dark mb-6 rounded-md border-l-4 px-4 py-3 text-sm"
    >
      {error}
    </p>
  );
}
