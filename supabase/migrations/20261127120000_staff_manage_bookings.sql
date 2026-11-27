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

drop policy if exists "Staff can view all bookings" on public.bookings;

create policy "Staff can view all bookings"
  on public.bookings
  for select
  to authenticated
  using ((select public.is_staff()));

create or replace function public.booking_user_emails(p_user_ids uuid[])
returns table (id uuid, email text)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_staff() then
    raise exception 'Only staff can see who made a booking';
  end if;

  return query
    select u.id, u.email::text
    from auth.users u
    where u.id = any (p_user_ids);
end;
$$;

revoke execute on function public.booking_user_emails(uuid[]) from public, anon;
grant execute on function public.booking_user_emails(uuid[]) to authenticated;

create or replace function public.set_booking_approval(
  p_booking_id bigint,
  p_approve boolean
)
returns public.bookings
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_booking public.bookings;
begin
  if not public.is_staff() then
    raise exception 'Only staff can approve or reject bookings';
  end if;

  select * into v_booking
  from public.bookings
  where id = p_booking_id
  for update;

  if not found then
    raise exception 'That booking no longer exists';
  end if;

  if v_booking.approved = 0 then
    raise exception 'That booking has already been rejected';
  end if;

  if p_approve and v_booking.approved = 1 then
    raise exception 'That booking is already approved';
  end if;

  update public.bookings
  set approved = case when p_approve then 1 else 0 end
  where id = p_booking_id
  returning * into v_booking;

  return v_booking;
end;
$$;

revoke execute on function public.set_booking_approval(bigint, boolean) from public, anon;
grant execute on function public.set_booking_approval(bigint, boolean) to authenticated;
