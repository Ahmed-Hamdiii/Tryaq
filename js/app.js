-- =====================================================================
-- Tiryaq batch 4. Run in the Supabase SQL editor, in SQL mode (not Logs mode).
-- Run this BEFORE replacing app.js, then replace app.js.
--
-- Every statement is safe to run twice. Each step has its rollback line above it.
-- Written against the LIVE schema. Do not run backend/supabase-schema.sql here.
-- =====================================================================


-- ---------------------------------------------------------------------
-- STEP 0. PRE-FLIGHT. Read-only. Look before you change policies.
-- ---------------------------------------------------------------------
-- Existing policies on the tables we are about to touch:
select schemaname, tablename, policyname, cmd, roles, qual
  from pg_policies
 where schemaname in ('public','storage')
   and tablename in ('prescriptions','pharmacy_documents','objects')
 order by 1,2,3;

-- Does the private bucket exist already?
select id, name, public from storage.buckets where id = 'pharmacy-verification-docs';

-- How many prescriptions exist, and do they have an owner column filled in?
select count(*) as prescriptions_total,
       count(*) filter (where customer_id is null) as without_customer,
       count(*) filter (where pharmacy_id is null) as without_pharmacy
  from public.prescriptions;

-- If STEP 2 below reports that a policy name already exists, read STEP 0's output
-- first: those rows show you exactly what is already protecting the table.


-- ---------------------------------------------------------------------
-- STEP 1. Private bucket for verification documents, plus its policies.
-- Documents live at '<pharmacy_id>/<document_type>-<timestamp>.<ext>'.
-- Rollback:
--   drop policy if exists "tiryaq owner uploads verification docs" on storage.objects;
--   drop policy if exists "tiryaq owner or admin reads verification docs" on storage.objects;
--   drop policy if exists "tiryaq owner replaces own verification docs" on storage.objects;
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('pharmacy-verification-docs', 'pharmacy-verification-docs', false)
on conflict (id) do update set public = false;

drop policy if exists "tiryaq owner uploads verification docs" on storage.objects;
create policy "tiryaq owner uploads verification docs" on storage.objects for insert to authenticated
  with check (
    bucket_id = 'pharmacy-verification-docs'
    and exists (
      select 1 from public.pharmacies p
       where p.id::text = (storage.foldername(name))[1]
         and p.owner_id = auth.uid()
         and p.verification_status in ('pending','rejected','verified')
    )
  );

drop policy if exists "tiryaq owner replaces own verification docs" on storage.objects;
create policy "tiryaq owner replaces own verification docs" on storage.objects for update to authenticated
  using (
    bucket_id = 'pharmacy-verification-docs'
    and exists (
      select 1 from public.pharmacies p
       where p.id::text = (storage.foldername(name))[1]
         and p.owner_id = auth.uid()
    )
  );

drop policy if exists "tiryaq owner or admin reads verification docs" on storage.objects;
create policy "tiryaq owner or admin reads verification docs" on storage.objects for select to authenticated
  using (
    bucket_id = 'pharmacy-verification-docs'
    and (
      public.current_user_role() = 'admin'
      or exists (
        select 1 from public.pharmacies p
         where p.id::text = (storage.foldername(name))[1]
           and p.owner_id = auth.uid()
      )
    )
  );


-- ---------------------------------------------------------------------
-- STEP 2. pharmacy_documents: RLS on, owner writes their own rows,
-- admin and the owning pharmacy read them.
-- Rollback: drop the four policies named "tiryaq ..." below.
-- ---------------------------------------------------------------------
alter table public.pharmacy_documents enable row level security;

drop policy if exists "tiryaq owner records own documents" on public.pharmacy_documents;
create policy "tiryaq owner records own documents" on public.pharmacy_documents for insert to authenticated
  with check (
    exists (
      select 1 from public.pharmacies p
       where p.id = pharmacy_documents.pharmacy_id
         and p.owner_id = auth.uid()
    )
  );

drop policy if exists "tiryaq owner reads own documents" on public.pharmacy_documents;
create policy "tiryaq owner reads own documents" on public.pharmacy_documents for select to authenticated
  using (
    public.current_user_role() = 'admin'
    or exists (
      select 1 from public.pharmacies p
       where p.id = pharmacy_documents.pharmacy_id
         and p.owner_id = auth.uid()
    )
  );

drop policy if exists "tiryaq owner replaces own document rows" on public.pharmacy_documents;
create policy "tiryaq owner replaces own document rows" on public.pharmacy_documents for update to authenticated
  using (
    exists (
      select 1 from public.pharmacies p
       where p.id = pharmacy_documents.pharmacy_id
         and p.owner_id = auth.uid()
    )
  );

drop policy if exists "tiryaq owner deletes own document rows" on public.pharmacy_documents;
create policy "tiryaq owner deletes own document rows" on public.pharmacy_documents for delete to authenticated
  using (
    exists (
      select 1 from public.pharmacies p
       where p.id = pharmacy_documents.pharmacy_id
         and p.owner_id = auth.uid()
    )
  );


-- ---------------------------------------------------------------------
-- STEP 3. OPTIONAL AND DEFENSIVE: prescriptions.
--
-- I could not read the live policies on public.prescriptions from outside the
-- project, so this step is written to be safe either way: it enables RLS and
-- creates three policies that only ever narrow access (a customer reads their
-- own prescriptions, the pharmacy on the row reads and replies, nobody else).
-- It REPLACES any existing policy that already has one of these three names and
-- leaves differently-named policies alone, so run STEP 0 first and read the
-- pg_policies output. If you already have policies covering the same ground with
-- other names, you can skip this step entirely.
--
-- Prescription photos are stored as a data URL in prescriptions.photo, not in
-- Storage, so there is no bucket to protect for them.
--
-- Rollback: drop the three policies named "tiryaq ..." below (RLS stays on,
-- which is the safe state).
-- ---------------------------------------------------------------------
alter table public.prescriptions enable row level security;

drop policy if exists "tiryaq customer inserts own prescription" on public.prescriptions;
create policy "tiryaq customer inserts own prescription" on public.prescriptions for insert to authenticated
  with check (customer_id = auth.uid());

drop policy if exists "tiryaq customer reads own prescription" on public.prescriptions;
create policy "tiryaq customer reads own prescription" on public.prescriptions for select to authenticated
  using (
    customer_id = auth.uid()
    or exists (
      select 1 from public.pharmacies p
       where p.id = prescriptions.pharmacy_id and p.owner_id = auth.uid()
    )
    or public.current_user_role() = 'admin'
  );

drop policy if exists "tiryaq pharmacy answers own prescriptions" on public.prescriptions;
create policy "tiryaq pharmacy answers own prescriptions" on public.prescriptions for update to authenticated
  using (
    exists (
      select 1 from public.pharmacies p
       where p.id = prescriptions.pharmacy_id and p.owner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.pharmacies p
       where p.id = prescriptions.pharmacy_id and p.owner_id = auth.uid()
    )
  );


-- ---------------------------------------------------------------------
-- STEP 4. Check it landed. Read-only.
-- ---------------------------------------------------------------------
select schemaname, tablename, policyname, cmd
  from pg_policies
 where policyname like 'tiryaq %'
 order by 1,2,3;

select id, name, public from storage.buckets where id = 'pharmacy-verification-docs';
