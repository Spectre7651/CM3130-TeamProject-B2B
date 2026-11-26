import { createBooking } from "@/actions/booking";
import {
  CLOSE_TIME,
  MAX_HOURS_WITHOUT_APPROVAL,
  OPEN_TIME,
  SLOT_MINUTES,
  labNow,
} from "@/utils/booking";

const inputClass =
  "focus:border-brand focus:ring-brand/30 w-full rounded border border-gray-300 bg-white px-3 py-2 focus:ring-2 focus:outline-none";
const labelClass = "text-brand-dark mb-1 block text-sm font-semibold";

export type BookingFormValues = {
  start?: string;
  end?: string;
  count?: string;
  purpose?: string;
};

export default function BookingForm({
  slug,
  units,
  inService,
  error,
  values = {},
}: {
  slug: string;
  units: number;
  inService: number;
  error?: string;
  values?: BookingFormValues;
}) {
  const min = `${labNow().slice(0, 10)}T${OPEN_TIME}`;

  return (
    <form action={createBooking} className="mt-4 flex flex-col gap-5">
      <input type="hidden" name="equipment" value={slug} />

      {error && (
        <p
          role="alert"
          className="rounded border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="start" className={labelClass}>
            Start
          </label>
          <input
            id="start"
            name="start"
            type="datetime-local"
            required
            min={min}
            step={SLOT_MINUTES * 60}
            defaultValue={values.start}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="end" className={labelClass}>
            End
          </label>
          <input
            id="end"
            name="end"
            type="datetime-local"
            required
            min={min}
            step={SLOT_MINUTES * 60}
            defaultValue={values.end}
            className={inputClass}
          />
        </div>
        <p className="text-foreground/60 -mt-3 text-xs sm:col-span-2">
          The lab is open {OPEN_TIME} to {CLOSE_TIME}, Monday to Friday. Times
          are in {SLOT_MINUTES}-minute steps. Bookings over{" "}
          {MAX_HOURS_WITHOUT_APPROVAL} hours need approval.
        </p>
      </div>

      {inService > 1 ? (
        <div className="max-w-40">
          <label htmlFor="count" className={labelClass}>
            How many?
          </label>
          <input
            id="count"
            name="count"
            type="number"
            required
            min={1}
            max={inService}
            defaultValue={values.count ?? 1}
            aria-describedby="count-hint"
            className={inputClass}
          />
          <p id="count-hint" className="text-foreground/60 mt-1 text-xs">
            {inService === units
              ? `${units} in the lab`
              : `${inService} of ${units} in service`}
          </p>
        </div>
      ) : (
        <input type="hidden" name="count" value={1} />
      )}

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
          defaultValue={values.purpose}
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
