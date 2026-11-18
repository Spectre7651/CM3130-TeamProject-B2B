import { Suspense } from "react";
import { createBooking } from "@/actions/booking";
import { equipment } from "@/data/equipment";

const inputClass =
  "focus:border-brand focus:ring-brand/30 w-full rounded border border-gray-300 bg-white px-3 py-2 focus:ring-2 focus:outline-none";
const labelClass = "text-brand-dark mb-1 block text-sm font-semibold";

export default function BookPage({ searchParams }: PageProps<"/book">) {
  return (
    <main className="bg-brand-light flex-1 px-4 py-12">
      <div className="mx-auto max-w-2xl">
        <h1 className="text-brand-dark text-3xl font-bold">Book equipment</h1>
        <p className="text-foreground/80 mt-2">
          Reserve lab hardware for your project. You need to be logged in with
          your RGU account to make a booking.
        </p>

        <Suspense fallback={<BookingForm />}>
          <BookingFormWithParams searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}

async function BookingFormWithParams({
  searchParams,
}: {
  searchParams: PageProps<"/book">["searchParams"];
}) {
  const { item, error, success } = await searchParams;
  return (
    <BookingForm
      selected={typeof item === "string" ? item : undefined}
      error={typeof error === "string" ? error : undefined}
      success={typeof success === "string" ? success : undefined}
    />
  );
}

function BookingForm({
  selected,
  error,
  success,
}: {
  selected?: string;
  error?: string;
  success?: string;
}) {
  return (
    <form
      action={createBooking}
      className="border-brand mt-8 flex flex-col gap-5 rounded-lg border-t-4 bg-white p-6 shadow-sm"
    >
      {error && (
        <p className="rounded border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}
      {success && (
        <p className="rounded border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
          {success}
        </p>
      )}

      <div>
        <label htmlFor="equipment" className={labelClass}>
          Equipment
        </label>
        <select
          id="equipment"
          name="equipment"
          required
          defaultValue={selected ?? ""}
          className={inputClass}
        >
          <option value="" disabled>
            Choose an item…
          </option>
          {equipment.map((e) => (
            <option key={e.slug} value={e.slug}>
              {e.name} (max {e.maxHours}h)
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <div>
          <label htmlFor="date" className={labelClass}>
            Date
          </label>
          <input
            id="date"
            name="date"
            type="date"
            required
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="startTime" className={labelClass}>
            Start time
          </label>
          <input
            id="startTime"
            name="startTime"
            type="time"
            required
            min="09:00"
            max="17:00"
            step={1800}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="hours" className={labelClass}>
            Hours
          </label>
          <input
            id="hours"
            name="hours"
            type="number"
            required
            min={1}
            max={8}
            defaultValue={1}
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label htmlFor="purpose" className={labelClass}>
          What&apos;s it for?
        </label>
        <textarea
          id="purpose"
          name="purpose"
          rows={3}
          required
          minLength={5}
          placeholder="e.g. Testing SLAM navigation for my honours project"
          className={inputClass}
        />
      </div>

      <button className="bg-brand hover:bg-brand-dark self-start rounded px-5 py-2 font-semibold text-white transition-colors">
        Request booking
      </button>
    </form>
  );
}
