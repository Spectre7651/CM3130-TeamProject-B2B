drop policy if exists "Users can view their own bookings" on public.bookings;

create policy "Users can view their own bookings"
  on public.bookings
  for select
  to authenticated
  using ((select auth.uid()) = userid);

create or replace function public.is_out_of_service(p_status json)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select coalesce(p_status::jsonb -> 'broken' = 'true'::jsonb, false)
    or coalesce(p_status::jsonb -> 'unavailable' = 'true'::jsonb, false);
$$;

create or replace function public.create_booking(
  p_robot_ids uuid[],
  p_count integer,
  p_start timestamp,
  p_end timestamp,
  p_reason text
)
returns public.bookings
language plpgsql
security definer
set search_path = ''
as $$
declare
  max_hours_without_approval constant integer := 8;
  open_time constant time := '09:00';
  close_time constant time := '17:00';

  v_user uuid := auth.uid();
  v_free uuid[];
  v_needs_approval boolean;
  v_booking public.bookings;
begin
  if v_user is null then
    raise exception 'You must be logged in to book equipment';
  end if;

  if p_count is null or p_count < 1 then
    raise exception 'You must book at least one unit';
  end if;

  if p_start is null or p_end is null or p_end <= p_start then
    raise exception 'The booking must end after it starts';
  end if;

  if p_start < (now() at time zone 'Europe/London') then
    raise exception 'Bookings can''t start in the past';
  end if;

  if extract(second from p_start) <> 0 or extract(minute from p_start)::int % 30 <> 0
    or extract(second from p_end) <> 0 or extract(minute from p_end)::int % 30 <> 0 then
    raise exception 'Bookings must start and end on the hour or half hour';
  end if;

  if p_start::time < open_time or p_start::time >= close_time
    or p_end::time <= open_time or p_end::time > close_time then
    raise exception 'Bookings must be within opening hours (% to %)',
      to_char(open_time, 'HH24:MI'), to_char(close_time, 'HH24:MI');
  end if;

  if extract(isodow from p_start) in (6, 7) or extract(isodow from p_end) in (6, 7) then
    raise exception 'Bookings can''t start or end on a weekend';
  end if;

  if coalesce(length(trim(p_reason)), 0) < 5 then
    raise exception 'Please tell us briefly what the booking is for';
  end if;

  if (select count(*) from public.robots where id = any (p_robot_ids))
       <> cardinality(p_robot_ids)
    or (select count(distinct name) from public.robots where id = any (p_robot_ids)) <> 1 then
    raise exception 'Unknown equipment';
  end if;

  if not exists (
    select 1 from public.robots r
    where r.id = any (p_robot_ids) and not public.is_out_of_service(r.current_status)
  ) then
    raise exception 'This equipment is currently out of service';
  end if;

  perform pg_advisory_xact_lock(hashtext('public.create_booking'));

  select array_agg(r.id order by r.id)
  into v_free
  from public.robots r
  where r.id = any (p_robot_ids)
    and not public.is_out_of_service(r.current_status)
    and not exists (
      select 1
      from public.bookings b
      where coalesce(b.approved, 1) <> 0
        and b.booking_start < p_end
        and b.booking_end > p_start
        and b.assets::jsonb ? r.id::text
    );

  if coalesce(cardinality(v_free), 0) < p_count then
    if coalesce(cardinality(v_free), 0) = 0 then
      raise exception 'None available for that time';
    end if;
    raise exception 'Only % available for that time', cardinality(v_free);
  end if;

  v_free := v_free[1:p_count];

  select bool_or(coalesce(approval_needed, false))
    or p_end - p_start > make_interval(hours => max_hours_without_approval)
  into v_needs_approval
  from public.robots
  where id = any (v_free);

  if exists (
    select 1 from public.profiles where id = v_user and role in ('admin', 'technician')
  ) then
    v_needs_approval := false;
  end if;

  insert into public.bookings
    (booking_start, booking_end, userid, assets, approved, reason)
  values
    (p_start, p_end, v_user, to_json(v_free),
     case when v_needs_approval then null else 1 end,
     trim(p_reason))
  returning * into v_booking;

  return v_booking;
end;
$$;

revoke execute on function public.create_booking(uuid[], integer, timestamp, timestamp, text) from public, anon;
grant execute on function public.create_booking(uuid[], integer, timestamp, timestamp, text) to authenticated;
