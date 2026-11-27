/**
 * Items a user must tick before a booking counts as returned (PB12).
 * The ids must match `required_items` in the `return_booking` database
 * function (supabase/migrations/20261127090000_booking_returns.sql).
 */
export const RETURN_CHECKLIST = [
  { id: "charged", label: "The batteries are charged, or put on charge" },
  { id: "all_parts", label: "All parts and cables are returned" },
  { id: "put_back", label: "It is back in its usual place in the lab" },
  {
    id: "no_damage",
    label: "Nothing is broken, or I have told a technician about it",
  },
] as const;
