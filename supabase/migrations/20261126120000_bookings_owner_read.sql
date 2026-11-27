-- Let logged-in users see their own bookings on the My bookings calendar.

drop policy if exists "Users can view their own bookings" on public.bookings;

create policy "Users can view their own bookings"
  on public.bookings
  for select
  to authenticated
  using ((select auth.uid()) = userid);
