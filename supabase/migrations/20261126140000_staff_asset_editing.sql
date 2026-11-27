create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role in ('admin', 'technician')
  );
$$;

revoke execute on function public.is_staff() from public, anon;
grant execute on function public.is_staff() to authenticated;

drop policy if exists "Staff can add robots" on public.robots;
create policy "Staff can add robots"
  on public.robots for insert to authenticated
  with check ((select public.is_staff()));

drop policy if exists "Staff can edit robots" on public.robots;
create policy "Staff can edit robots"
  on public.robots for update to authenticated
  using ((select public.is_staff()))
  with check ((select public.is_staff()));

drop policy if exists "Staff can delete robots" on public.robots;
create policy "Staff can delete robots"
  on public.robots for delete to authenticated
  using ((select public.is_staff()));

drop policy if exists "Staff can view all bookings" on public.bookings;
create policy "Staff can view all bookings"
  on public.bookings for select to authenticated
  using ((select public.is_staff()));

create or replace function public.robot_booking_stats()
returns table (
  robot_id uuid,
  upcoming bigint,
  past bigint,
  booked_now boolean,
  unique_bookers bigint
)
language sql
stable
security invoker
set search_path = ''
as $$
  with lab_now as (
    select now() at time zone 'Europe/London' as t
  ),
  per_robot as (
    select a.value::uuid as robot_id, b.booking_start, b.booking_end, b.userid
    from public.bookings b
    cross join lateral json_array_elements_text(
      case when json_typeof(b.assets) = 'array' then b.assets else '[]'::json end
    ) as a (value)
    where coalesce(b.approved, 1) <> 0
  )
  select
    p.robot_id,
    count(*) filter (where p.booking_start > n.t),
    count(*) filter (where p.booking_end <= n.t),
    coalesce(bool_or(p.booking_start <= n.t and p.booking_end > n.t), false),
    count(distinct p.userid)
  from per_robot p
  cross join lab_now n
  group by p.robot_id;
$$;

revoke execute on function public.robot_booking_stats() from public, anon;
grant execute on function public.robot_booking_stats() to authenticated;

create or replace function public.robot_model_booking_stats()
returns table (
  name text,
  upcoming bigint,
  past bigint,
  units_booked_now bigint,
  unique_bookers bigint
)
language sql
stable
security invoker
set search_path = ''
as $$
  with lab_now as (
    select now() at time zone 'Europe/London' as t
  ),
  per_robot as (
    select r.name, r.id as robot_id, b.id as booking_id,
      b.booking_start, b.booking_end, b.userid
    from public.bookings b
    cross join lateral json_array_elements_text(
      case when json_typeof(b.assets) = 'array' then b.assets else '[]'::json end
    ) as a (value)
    join public.robots r on r.id::text = a.value
    where coalesce(b.approved, 1) <> 0
  )
  select
    p.name,
    count(distinct p.booking_id) filter (where p.booking_start > n.t),
    count(distinct p.booking_id) filter (where p.booking_end <= n.t),
    count(distinct p.robot_id)
      filter (where p.booking_start <= n.t and p.booking_end > n.t),
    count(distinct p.userid)
  from per_robot p
  cross join lab_now n
  group by p.name;
$$;

revoke execute on function public.robot_model_booking_stats() from public, anon;
grant execute on function public.robot_model_booking_stats() to authenticated;
