-- Tiryaq follow-up migration. Run AFTER backend/supabase-schema.sql.
-- Creates a basic customer profile automatically after Supabase Auth signup.
create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (new.id, coalesce(nullif(trim(new.raw_user_meta_data->>'full_name'), ''), 'Tiryaq user'), 'customer')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_auth_user();

-- Keep expiry data in the database, not only in the browser.
alter table public.medicines
  add column if not exists expiry_date date;

-- The app reads and writes this column, so it must exist before the grant below.
alter table public.profiles
  add column if not exists has_chronic_condition boolean not null default false;

-- Prevent a normal authenticated client from changing role values.
revoke update on public.profiles from authenticated;
grant update (full_name, has_chronic_condition) on public.profiles to authenticated;
