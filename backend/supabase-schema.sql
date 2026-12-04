-- Tiryaq Supabase schema (fixed, re-runnable). Run in the Supabase SQL Editor.
-- Safe to run more than once: tables use IF NOT EXISTS, functions use CREATE OR REPLACE,
-- policies and triggers are dropped and recreated.

create extension if not exists pgcrypto;
create extension if not exists pg_trgm;

do $$ begin
  create type public.pharmacy_verification_status as enum ('pending','verified','rejected','suspended');
exception when duplicate_object then null; end $$;

-- ---------------------------------------------------------------- tables
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  role text not null check (role in ('customer','pharmacy','admin')) default 'customer',
  created_at timestamptz not null default now()
);
create table if not exists public.pharmacies (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references public.profiles(id) on delete cascade,
  name text not null,
  address text not null,
  phone text not null,
  phone_verified_at timestamptz,
  license_number text not null unique,
  responsible_pharmacist text not null,
  professional_credentials text not null,
  latitude double precision,
  longitude double precision,
  verification_status public.pharmacy_verification_status not null default 'pending',
  rejection_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.pharmacy_documents (
  id uuid primary key default gen_random_uuid(),
  pharmacy_id uuid not null references public.pharmacies(id) on delete cascade,
  storage_path text not null,
  document_type text not null check (document_type in ('pharmacy_license','pharmacist_credentials')),
  uploaded_at timestamptz not null default now()
);
create table if not exists public.medicines (
  id uuid primary key default gen_random_uuid(),
  pharmacy_id uuid not null references public.pharmacies(id) on delete cascade,
  name text not null,
  active_ingredient text,
  strength text,
  dosage_form text,
  price numeric(10,2) not null check (price >= 0),
  stock integer not null default 0 check (stock >= 0),
  created_at timestamptz not null default now()
);
-- items is written by place_order(): [{medicine_id,name,unit_price,quantity,line_total}]
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.profiles(id),
  pharmacy_id uuid not null references public.pharmacies(id),
  items jsonb not null,
  total numeric(10,2) not null check (total >= 0),
  delivery_address text not null,
  status text not null default 'pending' check (status in ('pending','accepted','preparing','ready','delivered','cancelled','rejected')),
  created_at timestamptz not null default now()
);
create table if not exists public.verification_audit_log (
  id uuid primary key default gen_random_uuid(),
  pharmacy_id uuid not null references public.pharmacies(id) on delete cascade,
  actor_id uuid references public.profiles(id),
  old_status public.pharmacy_verification_status,
  new_status public.pharmacy_verification_status not null,
  reason text,
  created_at timestamptz not null default now()
);
create table if not exists public.order_notifications (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  recipient_id uuid not null references public.profiles(id),
  message text not null,
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create table if not exists public.refill_reminders (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.profiles(id) on delete cascade,
  medicine_name text not null,
  remind_at timestamptz not null,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------- indexes
create index if not exists pharmacies_status_idx on public.pharmacies (verification_status);
create index if not exists pharmacies_verified_geo_idx on public.pharmacies (latitude, longitude)
  where verification_status = 'verified' and phone_verified_at is not null;
create index if not exists pharmacy_documents_pharmacy_idx on public.pharmacy_documents (pharmacy_id);
create index if not exists medicines_pharmacy_idx on public.medicines (pharmacy_id);
create index if not exists medicines_name_trgm_idx on public.medicines using gin (name gin_trgm_ops);
create index if not exists medicines_ingredient_trgm_idx on public.medicines using gin (active_ingredient gin_trgm_ops);
create index if not exists orders_customer_idx on public.orders (customer_id, created_at desc);
create index if not exists orders_pharmacy_idx on public.orders (pharmacy_id, status, created_at desc);
create index if not exists audit_pharmacy_idx on public.verification_audit_log (pharmacy_id, created_at desc);
create index if not exists notifications_unread_idx on public.order_notifications (recipient_id, created_at desc) where read_at is null;
create index if not exists notifications_order_idx on public.order_notifications (order_id);
create index if not exists refill_due_idx on public.refill_reminders (remind_at) where active;
create index if not exists refill_customer_idx on public.refill_reminders (customer_id);

-- ---------------------------------------------------------------- helpers
-- Role comes from the protected profiles table, never from client-supplied metadata.
create or replace function public.current_user_role() returns text
language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid()
$$;

create or replace function public.is_verified_pharmacy(p_id uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.pharmacies
                where id = p_id and verification_status = 'verified' and phone_verified_at is not null)
$$;

-- True for admins and for trusted server contexts (service role / SQL editor have no auth.uid()).
create or replace function public.is_privileged() returns boolean
language sql stable security definer set search_path = public as $$
  select auth.uid() is null or coalesce((select role = 'admin' from public.profiles where id = auth.uid()), false)
$$;

-- True when the caller owns a pharmacy that has received an order from this customer.
create or replace function public.owner_has_customer(p_customer uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.orders o join public.pharmacies p on p.id = o.pharmacy_id
                where o.customer_id = p_customer and p.owner_id = auth.uid())
$$;

-- ---------------------------------------------------------------- profiles
-- Clients can never change their own role. Roles change only inside other triggers
-- (pg_trigger_depth() > 1), as admin, or from the SQL editor / service role.
create or replace function public.guard_profile_update() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.role is distinct from old.role and pg_trigger_depth() <= 1 and not public.is_privileged() then
    raise exception 'role cannot be changed directly' using errcode = '42501';
  end if;
  if new.id is distinct from old.id then
    raise exception 'id cannot be changed' using errcode = '42501';
  end if;
  return new;
end $$;
drop trigger if exists profiles_guard on public.profiles;
create trigger profiles_guard before update on public.profiles
  for each row execute function public.guard_profile_update();

-- ---------------------------------------------------------------- pharmacies
create or replace function public.touch_updated_at() returns trigger
language plpgsql as $$ begin new.updated_at = now(); return new; end $$;

-- Owners cannot touch protected columns. Admins / service role can.
create or replace function public.guard_pharmacy_write() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if public.is_privileged() then
    return new;
  end if;
  if tg_op = 'INSERT' then
    if new.verification_status <> 'pending' or new.phone_verified_at is not null or new.rejection_reason is not null then
      raise exception 'verification fields are managed by Tiryaq staff' using errcode = '42501';
    end if;
    return new;
  end if;
  -- UPDATE by a normal user
  if new.owner_id is distinct from old.owner_id
     or new.phone_verified_at is distinct from old.phone_verified_at
     or new.rejection_reason is distinct from old.rejection_reason
     or new.created_at is distinct from old.created_at then
    raise exception 'protected pharmacy columns cannot be changed' using errcode = '42501';
  end if;
  if new.verification_status is distinct from old.verification_status then
    -- the only owner-allowed move: resubmit a rejected application
    if not (old.verification_status = 'rejected' and new.verification_status = 'pending') then
      raise exception 'verification_status is managed by Tiryaq staff' using errcode = '42501';
    end if;
  end if;
  -- a changed phone number must be verified again
  if new.phone is distinct from old.phone then
    new.phone_verified_at := null;
  end if;
  return new;
end $$;
drop trigger if exists pharmacies_guard on public.pharmacies;
create trigger pharmacies_guard before insert or update on public.pharmacies
  for each row execute function public.guard_pharmacy_write();

drop trigger if exists pharmacies_touch on public.pharmacies;
create trigger pharmacies_touch before update on public.pharmacies
  for each row execute function public.touch_updated_at();

-- Submitting a pharmacy application makes the user a pharmacy owner.
create or replace function public.promote_pharmacy_owner() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update public.profiles set role = 'pharmacy' where id = new.owner_id and role = 'customer';
  return new;
end $$;
drop trigger if exists pharmacies_promote_owner on public.pharmacies;
create trigger pharmacies_promote_owner after insert on public.pharmacies
  for each row execute function public.promote_pharmacy_owner();

-- Automatically record every verification-state transition.
create or replace function public.log_pharmacy_verification_change() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if old.verification_status is distinct from new.verification_status then
    insert into public.verification_audit_log(pharmacy_id, actor_id, old_status, new_status, reason)
    values (new.id, auth.uid(), old.verification_status, new.verification_status, new.rejection_reason);
  end if;
  return new;
end $$;
drop trigger if exists pharmacy_verification_audit on public.pharmacies;
create trigger pharmacy_verification_audit after update on public.pharmacies
  for each row execute function public.log_pharmacy_verification_change();

-- Public, safe view of verified pharmacies. Runs with the view owner's rights on purpose,
-- so it exposes ONLY these columns (no phone, license, pharmacist, credentials).
create or replace view public.public_pharmacies as
  select id, name, address, latitude, longitude
  from public.pharmacies
  where verification_status = 'verified' and phone_verified_at is not null;

-- ---------------------------------------------------------------- orders: place / transition
create or replace function public.place_order(p_pharmacy_id uuid, p_items jsonb, p_delivery_address text)
returns public.orders
language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_owner uuid;
  v_total numeric(10,2) := 0;
  v_lines jsonb := '[]'::jsonb;
  v_wanted int;
  v_found int := 0;
  v_order public.orders;
  r record;
begin
  if v_uid is null then raise exception 'authentication required' using errcode = '28000'; end if;
  if not exists (select 1 from public.profiles where id = v_uid) then
    raise exception 'profile missing' using errcode = '23503';
  end if;
  if nullif(btrim(p_delivery_address), '') is null then raise exception 'delivery address required'; end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'items must be a non-empty array of {medicine_id, quantity}';
  end if;
  if exists (
    select 1 from jsonb_array_elements(p_items) e
    where jsonb_typeof(e) <> 'object'
       or coalesce(e->>'medicine_id', '') !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
       or coalesce(e->>'quantity', '') !~ '^[1-9][0-9]{0,3}$'
  ) then
    raise exception 'each item needs a valid medicine_id and a quantity between 1 and 9999';
  end if;

  select owner_id into v_owner from public.pharmacies
   where id = p_pharmacy_id and verification_status = 'verified' and phone_verified_at is not null;
  if not found then raise exception 'pharmacy is not available'; end if;
  if v_owner = v_uid then raise exception 'cannot order from your own pharmacy'; end if;

  select count(distinct (e->>'medicine_id')::uuid) into v_wanted from jsonb_array_elements(p_items) e;

  -- lock rows in a fixed order (no deadlocks), price and stock-check from the database
  for r in
    select m.id, m.name, m.price, m.stock, q.qty
    from (select (e->>'medicine_id')::uuid as mid, sum((e->>'quantity')::int) as qty
          from jsonb_array_elements(p_items) e group by 1) q
    join public.medicines m on m.id = q.mid and m.pharmacy_id = p_pharmacy_id
    order by m.id
    for update of m
  loop
    v_found := v_found + 1;
    if r.stock < r.qty then
      raise exception 'not enough stock for %', r.name using errcode = '23514';
    end if;
    update public.medicines set stock = stock - r.qty where id = r.id;
    v_total := v_total + r.price * r.qty;
    v_lines := v_lines || jsonb_build_object(
      'medicine_id', r.id, 'name', r.name, 'unit_price', r.price,
      'quantity', r.qty, 'line_total', r.price * r.qty);
  end loop;
  if v_found <> v_wanted then
    raise exception 'one or more medicines do not belong to this pharmacy';
  end if;

  insert into public.orders(customer_id, pharmacy_id, items, total, delivery_address)
  values (v_uid, p_pharmacy_id, v_lines, v_total, btrim(p_delivery_address))
  returning * into v_order;

  insert into public.order_notifications(order_id, recipient_id, message)
  values (v_order.id, v_owner, 'New order received');
  return v_order;
end $$;
revoke all on function public.place_order(uuid, jsonb, text) from public, anon;
grant execute on function public.place_order(uuid, jsonb, text) to authenticated;

-- Valid status moves, enforced for normal users (admins / service role are unrestricted).
create or replace function public.guard_order_update() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_owner boolean;
begin
  if pg_trigger_depth() > 1 or public.is_privileged() then
    return new;
  end if;
  if new.id is distinct from old.id or new.customer_id is distinct from old.customer_id
     or new.pharmacy_id is distinct from old.pharmacy_id or new.items is distinct from old.items
     or new.total is distinct from old.total or new.delivery_address is distinct from old.delivery_address
     or new.created_at is distinct from old.created_at then
    raise exception 'only the order status can be changed' using errcode = '42501';
  end if;
  if new.status = old.status then return new; end if;

  select exists(select 1 from public.pharmacies p where p.id = old.pharmacy_id and p.owner_id = v_uid) into v_owner;

  if v_owner and (old.status, new.status) in (
       ('pending','accepted'), ('pending','rejected'),
       ('accepted','preparing'), ('accepted','rejected'),
       ('preparing','ready'), ('ready','delivered')) then
    return new;
  end if;
  if old.customer_id = v_uid and old.status = 'pending' and new.status = 'cancelled' then
    return new;
  end if;
  raise exception 'invalid order status change: % -> %', old.status, new.status using errcode = '42501';
end $$;
drop trigger if exists orders_guard on public.orders;
create trigger orders_guard before update on public.orders
  for each row execute function public.guard_order_update();

-- Restore stock when an order is cancelled/rejected, and notify the other side.
create or replace function public.after_order_status_change() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  v_owner uuid;
  it jsonb;
begin
  if new.status in ('cancelled','rejected') and old.status not in ('cancelled','rejected') then
    for it in select * from jsonb_array_elements(new.items) order by (value->>'medicine_id') loop
      update public.medicines set stock = stock + (it->>'quantity')::int
       where id = (it->>'medicine_id')::uuid;
    end loop;
  end if;
  select owner_id into v_owner from public.pharmacies where id = new.pharmacy_id;
  if auth.uid() = new.customer_id then
    insert into public.order_notifications(order_id, recipient_id, message)
    values (new.id, v_owner, 'Order ' || new.status);
  else
    insert into public.order_notifications(order_id, recipient_id, message)
    values (new.id, new.customer_id, 'Your order is now ' || new.status);
  end if;
  return new;
end $$;
drop trigger if exists orders_after_status on public.orders;
create trigger orders_after_status after update of status on public.orders
  for each row when (old.status is distinct from new.status)
  execute function public.after_order_status_change();

-- Trigger functions are not callable by API clients.
revoke all on function public.guard_profile_update() from public, anon, authenticated;
revoke all on function public.guard_pharmacy_write() from public, anon, authenticated;
revoke all on function public.promote_pharmacy_owner() from public, anon, authenticated;
revoke all on function public.log_pharmacy_verification_change() from public, anon, authenticated;
revoke all on function public.guard_order_update() from public, anon, authenticated;
revoke all on function public.after_order_status_change() from public, anon, authenticated;

-- ---------------------------------------------------------------- RLS
alter table public.profiles enable row level security;
alter table public.pharmacies enable row level security;
alter table public.pharmacy_documents enable row level security;
alter table public.medicines enable row level security;
alter table public.orders enable row level security;
alter table public.verification_audit_log enable row level security;
alter table public.order_notifications enable row level security;
alter table public.refill_reminders enable row level security;

-- Orders: clients may only read, and update the status column. Creation goes through place_order().
revoke insert, delete on public.orders from anon, authenticated;
revoke update on public.orders from anon, authenticated;
grant update (status) on public.orders to authenticated;
-- Public view access
revoke all on public.public_pharmacies from public;
grant select on public.public_pharmacies to anon, authenticated;

-- profiles
drop policy if exists "profile owner or admin reads profiles" on public.profiles;
drop policy if exists "user creates own profile" on public.profiles;
drop policy if exists "user updates own non-role profile fields" on public.profiles;
drop policy if exists "pharmacy owner reads ordering customers" on public.profiles;
create policy "profile owner or admin reads profiles" on public.profiles for select
  using (id = auth.uid() or public.current_user_role() = 'admin');
create policy "pharmacy owner reads ordering customers" on public.profiles for select
  using (public.owner_has_customer(id));
create policy "user creates own profile" on public.profiles for insert
  with check (id = auth.uid() and role = 'customer');
create policy "user updates own profile" on public.profiles for update
  using (id = auth.uid()) with check (id = auth.uid());   -- role changes blocked by trigger

-- pharmacies (public discovery goes through public.public_pharmacies only)
drop policy if exists "owner reads own pharmacy or admin reads all" on public.pharmacies;
drop policy if exists "authenticated user submits pending pharmacy" on public.pharmacies;
drop policy if exists "pharmacy owner edits only pending application" on public.pharmacies;
drop policy if exists "admin controls pharmacy verification" on public.pharmacies;
create policy "owner reads own pharmacy or admin reads all" on public.pharmacies for select
  using (owner_id = auth.uid() or public.current_user_role() = 'admin');
create policy "authenticated user submits pending pharmacy" on public.pharmacies for insert
  with check (owner_id = auth.uid() and verification_status = 'pending');
create policy "pharmacy owner edits only pending application" on public.pharmacies for update
  using (owner_id = auth.uid() and verification_status in ('pending','rejected'))
  with check (owner_id = auth.uid() and verification_status in ('pending','rejected'));
create policy "admin controls pharmacy verification" on public.pharmacies for update
  using (public.current_user_role() = 'admin') with check (public.current_user_role() = 'admin');

-- medicines
drop policy if exists "only verified pharmacies publish medicines" on public.medicines;
drop policy if exists "only verified pharmacy owner updates medicines" on public.medicines;
drop policy if exists "public sees medicines from verified pharmacies" on public.medicines;
drop policy if exists "verified pharmacy owner deletes medicines" on public.medicines;
drop policy if exists "owner reads own medicines" on public.medicines;
create policy "only verified pharmacies publish medicines" on public.medicines for insert
  with check (exists(select 1 from public.pharmacies p where p.id = pharmacy_id and p.owner_id = auth.uid()
              and p.verification_status = 'verified' and p.phone_verified_at is not null));
create policy "only verified pharmacy owner updates medicines" on public.medicines for update
  using (exists(select 1 from public.pharmacies p where p.id = pharmacy_id and p.owner_id = auth.uid()
          and p.verification_status = 'verified' and p.phone_verified_at is not null))
  with check (exists(select 1 from public.pharmacies p where p.id = pharmacy_id and p.owner_id = auth.uid()
          and p.verification_status = 'verified' and p.phone_verified_at is not null));
create policy "verified pharmacy owner deletes medicines" on public.medicines for delete
  using (exists(select 1 from public.pharmacies p where p.id = pharmacy_id and p.owner_id = auth.uid()
          and p.verification_status = 'verified' and p.phone_verified_at is not null));
create policy "public sees medicines from verified pharmacies" on public.medicines for select
  using (public.is_verified_pharmacy(pharmacy_id));
create policy "owner reads own medicines" on public.medicines for select
  using (exists(select 1 from public.pharmacies p where p.id = pharmacy_id and p.owner_id = auth.uid()));

-- orders (no insert policy on purpose: use place_order())
drop policy if exists "customers create orders only with verified pharmacies" on public.orders;
drop policy if exists "customer or pharmacy owner reads orders" on public.orders;
drop policy if exists "customer cancels own pending order" on public.orders;
drop policy if exists "pharmacy owner updates order status" on public.orders;
create policy "customer or pharmacy owner reads orders" on public.orders for select
  using (customer_id = auth.uid()
         or exists(select 1 from public.pharmacies p where p.id = pharmacy_id and p.owner_id = auth.uid())
         or public.current_user_role() = 'admin');
create policy "customer cancels own pending order" on public.orders for update
  using (customer_id = auth.uid() and status = 'pending')
  with check (customer_id = auth.uid() and status = 'cancelled');
create policy "pharmacy owner updates order status" on public.orders for update
  using (status in ('pending','accepted','preparing','ready')
         and exists(select 1 from public.pharmacies p where p.id = pharmacy_id and p.owner_id = auth.uid()
                    and p.verification_status = 'verified'))
  with check (exists(select 1 from public.pharmacies p where p.id = pharmacy_id and p.owner_id = auth.uid()
                    and p.verification_status = 'verified'));

-- pharmacy_documents
drop policy if exists "pharmacy owner reads own docs or admin" on public.pharmacy_documents;
drop policy if exists "owner uploads docs for own pharmacy" on public.pharmacy_documents;
create policy "pharmacy owner reads own docs or admin" on public.pharmacy_documents for select
  using (exists(select 1 from public.pharmacies p where p.id = pharmacy_id
                and (p.owner_id = auth.uid() or public.current_user_role() = 'admin')));
create policy "owner uploads docs for own pharmacy" on public.pharmacy_documents for insert
  with check (exists(select 1 from public.pharmacies p where p.id = pharmacy_id and p.owner_id = auth.uid()
                and p.verification_status in ('pending','rejected')));

-- audit log
drop policy if exists "admin reads verification audit" on public.verification_audit_log;
drop policy if exists "admin writes verification audit" on public.verification_audit_log;
create policy "admin reads verification audit" on public.verification_audit_log for select
  using (public.current_user_role() = 'admin');
create policy "admin writes verification audit" on public.verification_audit_log for insert
  with check (public.current_user_role() = 'admin');

-- notifications
drop policy if exists "recipient reads own notifications" on public.order_notifications;
drop policy if exists "recipient marks own notifications read" on public.order_notifications;
create policy "recipient reads own notifications" on public.order_notifications for select
  using (recipient_id = auth.uid());
create policy "recipient marks own notifications read" on public.order_notifications for update
  using (recipient_id = auth.uid()) with check (recipient_id = auth.uid());
revoke update on public.order_notifications from anon, authenticated;
grant update (read_at) on public.order_notifications to authenticated;

-- refill reminders
drop policy if exists "customer manages own refill reminders" on public.refill_reminders;
create policy "customer manages own refill reminders" on public.refill_reminders for all
  using (customer_id = auth.uid()) with check (customer_id = auth.uid());

-- ---------------------------------------------------------------- manual steps (Storage)
-- 1. Dashboard > Storage: create a PRIVATE bucket named pharmacy-verification-docs.
-- 2. Upload paths should be '<pharmacy_id>/<filename>'. Then add policies, for example:
--
-- create policy "owner uploads verification docs" on storage.objects for insert to authenticated
--   with check (bucket_id = 'pharmacy-verification-docs' and exists (
--     select 1 from public.pharmacies p
--     where p.id::text = (storage.foldername(name))[1] and p.owner_id = auth.uid()
--       and p.verification_status in ('pending','rejected')));
-- create policy "owner or admin reads verification docs" on storage.objects for select to authenticated
--   using (bucket_id = 'pharmacy-verification-docs' and (
--     public.current_user_role() = 'admin' or exists (
--       select 1 from public.pharmacies p
--       where p.id::text = (storage.foldername(name))[1] and p.owner_id = auth.uid())));
-- 3. Promote admins manually: update public.profiles set role='admin' where id='<uuid>';
-- 4. Use Edge Functions/service role only for SMS OTP (sets phone_verified_at), license checks,
--    admin decisions, notification delivery and scheduled reminders.
