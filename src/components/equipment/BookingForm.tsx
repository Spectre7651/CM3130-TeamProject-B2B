import { createBooking } from "@/actions/booking";
import { MAX_HOURS_WITHOUT_APPROVAL } from "@/utils/booking";

const inputClass =
  "focus:border-brand focus:ring-brand/30 w-full rounded border border-gray-300 bg-white px-3 py-2 focus:ring-2 focus:outline-none";
const labelClass = "text-brand-dark mb-1 block text-sm font-semibold";

export default function BookingForm({
  slug,
  error,
  success,
}: {
  slug: string;
  error?: string;
  success?: string;
}) {
  return (
    <form action={createBooking} className="mt-4 flex flex-col gap-5">
      <input type="hidden" name="equipment" value={slug} />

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
            defaultValue={1}
            aria-describedby="hours-hint"
            className={inputClass}
          />
          <p id="hours-hint" className="text-foreground/60 mt-1 text-xs">
            Over {MAX_HOURS_WITHOUT_APPROVAL}h needs approval
          </p>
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
