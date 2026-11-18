-- Robots in the lab. One row per physical unit; units of the same model share
-- a name and are grouped together on the Equipment page.

create table public.robots (
  id uuid not null default gen_random_uuid(),
  created_at timestamp with time zone not null default now(),
  name text null,
  description text null,
  approval_needed boolean null,
  current_status json null,
  desired_status json null,
  -- {"room": "N426", "sublocation": "Top of Filing Cabinet"}
  home_location json null,
  constraint robots_pkey primary key (id)
);

alter table public.robots enable row level security;
