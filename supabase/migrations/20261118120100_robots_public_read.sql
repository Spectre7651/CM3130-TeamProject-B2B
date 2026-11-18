-- Let anyone, logged in or not, view the robots catalogue on the Equipment
-- page.

alter table public.robots enable row level security;

drop policy if exists "Anyone can view robots" on public.robots;

create policy "Anyone can view robots"
  on public.robots
  for select
  to anon, authenticated
  using (true);
