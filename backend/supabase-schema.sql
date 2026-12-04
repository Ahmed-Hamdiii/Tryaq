-- Tiryaq Supabase starter schema. Run in Supabase SQL Editor after configuring Auth.
create extension if not exists pgcrypto;

create type public.pharmacy_verification_status as enum ('pending','verified','rejected','suspended');
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  role text not null check (role in ('customer','pharmacy','admin')) default 'customer',
  created_at timestamptz not null default now()
);
create table public.pharmacies (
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
create table public.pharmacy_documents (
  id uuid primary key default gen_random_uuid(),
  pharmacy_id uuid not null references public.pharmacies(id) on delete cascade,
  storage_path text not null,
  document_type text not null check (document_type in ('pharmacy_license','pharmacist_credentials')),
  uploaded_at timestamptz not null default now()
);
create table public.medicines (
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
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.profiles(id),
  pharmacy_id uuid not null references public.pharmacies(id),
  items jsonb not null,
  total numeric(10,2) not null check (total >= 0),
  delivery_address text not null,
  status text not null default 'pending' check (status in ('pending','accepted','preparing','ready','delivered','cancelled','rejected')),
  created_at timestamptz not null default now()
);
create table public.verification_audit_log (
  id uuid primary key default gen_random_uuid(),
  pharmacy_id uuid not null references public.pharmacies(id) on delete cascade,
  actor_id uuid references public.profiles(id),
  old_status public.pharmacy_verification_status,
  new_status public.pharmacy_verification_status not null,
  reason text,
  created_at timestamptz not null default now()
);
create table public.order_notifications (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  recipient_id uuid not null references public.profiles(id),
  message text not null,
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create table public.refill_reminders (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.profiles(id) on delete cascade,
  medicine_name text not null,
  remind_at timestamptz not null,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Helper: role is derived from the protected profiles table, not client-supplied metadata.
create or replace function public.current_user_role() returns text language sql stable security definer set search_path=public as $$
  select role from public.profiles where id = auth.uid()
$$;
create or replace function public.is_verified_pharmacy(p_id uuid) returns boolean language sql stable security definer set search_path=public as $$
  select exists(select 1 from public.pharmacies where id=p_id and verification_status='verified' and phone_verified_at is not null)
$$;

alter table public.profiles enable row level security;
alter table public.pharmacies enable row level security;
alter table public.pharmacy_documents enable row level security;
alter table public.medicines enable row level security;
alter table public.orders enable row level security;
alter table public.verification_audit_log enable row level security;
alter table public.order_notifications enable row level security;
alter table public.refill_reminders enable row level security;

create policy "profile owner or admin reads profiles" on public.profiles for select using (id=auth.uid() or public.current_user_role()='admin');
create policy "owner reads own pharmacy or admin reads all" on public.pharmacies for select using (owner_id=auth.uid() or public.current_user_role()='admin' or verification_status='verified');
create policy "authenticated user submits pending pharmacy" on public.pharmacies for insert with check (owner_id=auth.uid() and verification_status='pending');
create policy "pharmacy owner edits only pending application" on public.pharmacies for update using (owner_id=auth.uid() and verification_status in ('pending','rejected')) with check (owner_id=auth.uid() and verification_status in ('pending','rejected'));
create policy "admin controls pharmacy verification" on public.pharmacies for update using (public.current_user_role()='admin') with check (public.current_user_role()='admin');
create policy "only verified pharmacies publish medicines" on public.medicines for insert with check (exists(select 1 from public.pharmacies p where p.id=pharmacy_id and p.owner_id=auth.uid() and p.verification_status='verified' and p.phone_verified_at is not null));
create policy "only verified pharmacy owner updates medicines" on public.medicines for update using (exists(select 1 from public.pharmacies p where p.id=pharmacy_id and p.owner_id=auth.uid() and p.verification_status='verified')) with check (exists(select 1 from public.pharmacies p where p.id=pharmacy_id and p.owner_id=auth.uid() and p.verification_status='verified'));
create policy "public sees medicines from verified pharmacies" on public.medicines for select using (public.is_verified_pharmacy(pharmacy_id));
create policy "customers create orders only with verified pharmacies" on public.orders for insert with check (customer_id=auth.uid() and public.is_verified_pharmacy(pharmacy_id));
create policy "customer or pharmacy owner reads orders" on public.orders for select using (customer_id=auth.uid() or exists(select 1 from public.pharmacies p where p.id=pharmacy_id and p.owner_id=auth.uid()) or public.current_user_role()='admin');
create policy "pharmacy owner reads own docs or admin" on public.pharmacy_documents for select using (exists(select 1 from public.pharmacies p where p.id=pharmacy_id and (p.owner_id=auth.uid() or public.current_user_role()='admin')));
create policy "owner uploads docs for own pharmacy" on public.pharmacy_documents for insert with check (exists(select 1 from public.pharmacies p where p.id=pharmacy_id and p.owner_id=auth.uid() and p.verification_status='pending'));
create policy "admin reads verification audit" on public.verification_audit_log for select using (public.current_user_role()='admin');
create policy "admin writes verification audit" on public.verification_audit_log for insert with check (public.current_user_role()='admin');
create policy "recipient reads own notifications" on public.order_notifications for select using (recipient_id=auth.uid());
create policy "customer manages own refill reminders" on public.refill_reminders for all using (customer_id=auth.uid()) with check (customer_id=auth.uid());

-- Create a PRIVATE Storage bucket named pharmacy-verification-docs in the dashboard.
-- Storage policies should permit upload/read only to the authenticated pharmacy owner and admin.
-- Do not make this bucket public. Use Edge Functions/service role only for trusted SMS OTP,
-- independent license checks, admin decisions, order notification delivery and scheduled reminders.

-- Automatically record every verification-state transition.
create or replace function public.log_pharmacy_verification_change() returns trigger language plpgsql security definer set search_path=public as $$
begin
  if old.verification_status is distinct from new.verification_status then
    insert into public.verification_audit_log(pharmacy_id,actor_id,old_status,new_status,reason)
    values(new.id,auth.uid(),old.verification_status,new.verification_status,new.rejection_reason);
  end if;
  return new;
end;
$$;
create trigger pharmacy_verification_audit after update on public.pharmacies
for each row execute function public.log_pharmacy_verification_change();

-- Allow users to create only their own basic customer profile. Promote admin accounts
-- manually from the Supabase SQL editor; never expose an admin role selector in signup.
create policy "user creates own profile" on public.profiles for insert with check (id=auth.uid() and role='customer');
create policy "user updates own non-role profile fields" on public.profiles for update using (id=auth.uid()) with check (id=auth.uid() and role='customer');
