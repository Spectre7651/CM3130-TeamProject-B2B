-- Only allow accounts with an @rgu.ac.uk email address.
--
-- Blocks sign ups and edits enforced at the database level

create or replace function public.enforce_rgu_email()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.email is null or lower(new.email) !~ '^[^@]+@rgu\.ac\.uk$' then
    raise exception 'Only @rgu.ac.uk email addresses are allowed'
      using errcode = 'check_violation';
  end if;

  return new;
end;
$$;

drop trigger if exists enforce_rgu_email on auth.users;

create trigger enforce_rgu_email
  before insert or update of email on auth.users
  for each row
  execute function public.enforce_rgu_email();
