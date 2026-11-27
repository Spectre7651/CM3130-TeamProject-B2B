-- PB12: return checklist.
-- A user marks their booking as returned. They must tick every item on the
-- checklist first. The item ids here must match RETURN_CHECKLIST in
-- src/utils/returns.ts.

alter table public.bookings
  add column if not exists returned_at timestamp with time zone null,
  add column if not exists return_checklist jsonb null;

create or replace function public.return_booking(
  p_booking_id bigint,
  p_checklist jsonb
)
returns public.bookings
language plpgsql
security definer
set search_path = ''
as $$
declare
  required_items constant text[] :=
    array['charged', 'all_parts', 'put_back', 'no_damage'];

  v_user uuid := auth.uid();
  v_booking public.bookings;
  v_item text;
begin
  if v_user is null then
    raise exception 'You must be logged in to return equipment';
  end if;

  select * into v_booking
  from public.bookings
  where id = p_booking_id
  for update;

  if not found or v_booking.userid is distinct from v_user then
    raise exception 'Booking not found';
  end if;

  if v_booking.returned_at is not null then
    raise exception 'This booking has already been returned';
  end if;

  if v_booking.approved is distinct from 1 then
    raise exception 'Only confirmed bookings can be returned';
  end if;

  if v_booking.booking_start > (now() at time zone 'Europe/London') then
    raise exception 'You can''t return equipment before the booking starts';
  end if;

  foreach v_item in array required_items loop
    if coalesce(p_checklist -> v_item = 'true'::jsonb, false) is not true then
      raise exception 'Please tick every item on the checklist';
    end if;
  end loop;

  update public.bookings
  set returned_at = now(),
      return_checklist = p_checklist
  where id = p_booking_id
  returning * into v_booking;

  return v_booking;
end;
$$;

revoke execute on function public.return_booking(bigint, jsonb) from public, anon;
grant execute on function public.return_booking(bigint, jsonb) to authenticated;
