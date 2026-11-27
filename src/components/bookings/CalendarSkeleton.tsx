export default function CalendarSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="border-brand animate-pulse rounded-lg border-t-4 bg-white p-6 shadow-sm"
    >
      <div className="bg-brand-light mx-auto h-7 w-48 rounded" />
      <div className="mt-6 grid grid-cols-7 gap-2">
        {Array.from({ length: 35 }, (_, i) => (
          <div key={i} className="bg-brand-light h-16 rounded sm:h-28" />
        ))}
      </div>
    </div>
  );
}
