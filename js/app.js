-- Tiryaq: pharmacy tools (run once in Supabase > SQL Editor)
-- Adds: accept/reject with reason, pharmacy-set final price, substitute offers,
-- prescription quotes, open/closed switch and delivery radius.

-- 1) New columns ------------------------------------------------------------
alter table public.orders add column if not exists delivery_fee numeric;
alter table public.orders add column if not exists final_total  numeric;
alter table public.orders add column if not exists reject_reason text;
alter table public.orders add column if not exists priced_at     timestamptz;

alter table public.prescriptions add column if not exists quote_price         numeric;
alter table public.prescriptions add column if not exists quote_ready_minutes integer;
alter table public.prescriptions add column if not exists quoted_at           timestamptz;

alter table public.pharmacies add column if not exists is_open            boolean not null default true;
alter table public.pharmacies add column if not exists delivery_radius_km numeric not null default 10;

-- 2) Pharmacy sets the final price on an order -------------------------------
create or replace function public.set_order_price(p_order_id uuid, p_delivery_fee numeric, p_total numeric)
returns void language plpgsql security definer set search_path = public as $$
declare v_ph uuid;
begin
  select id into v_ph from pharmacies where owner_id = auth.uid() limit 1;
  if v_ph is null then raise exception 'not a pharmacy account'; end if;
  update orders
     set delivery_fee = coalesce(p_delivery_fee, 0),
         final_total  = p_total,
         total        = p_total,
         priced_at    = now()
   where id = p_order_id and pharmacy_id = v_ph;
  if not found then raise exception 'order not found for this pharmacy'; end if;
end $$;

-- 3) Pharmacy open/closed + delivery radius ---------------------------------
create or replace function public.set_pharmacy_open(p_is_open boolean, p_radius_km numeric default null)
returns void language plpgsql security definer set search_path = public as $$
begin
  update pharmacies
     set is_open            = coalesce(p_is_open, is_open),
         delivery_radius_km = coalesce(p_radius_km, delivery_radius_km)
   where owner_id = auth.uid();
  if not found then raise exception 'no pharmacy linked to this account'; end if;
end $$;

-- 4) Substitute offers on an order item -------------------------------------
create or replace function public.offer_substitute(p_order_id uuid, p_item_name text, p_sub_name text, p_sub_price numeric)
returns void language plpgsql security definer set search_path = public as $$
declare v_ph uuid; v_items jsonb;
begin
  select id into v_ph from pharmacies where owner_id = auth.uid() limit 1;
  if v_ph is null then raise exception 'not a pharmacy account'; end if;
  select items into v_items from orders where id = p_order_id and pharmacy_id = v_ph;
  if v_items is null then raise exception 'order not found for this pharmacy'; end if;
  update orders set items = (
    select jsonb_agg(case when elem->>'name' = p_item_name
      then jsonb_set(elem, '{sub}', jsonb_build_object('name', p_sub_name, 'price', p_sub_price, 'status', 'offered'))
      else elem end)
    from jsonb_array_elements(items) elem)
  where id = p_order_id;
end $$;

-- 5) Customer accepts or declines a substitute ------------------------------
create or replace function public.respond_substitute(p_order_id uuid, p_item_name text, p_accept boolean)
returns void language plpgsql security definer set search_path = public as $$
declare v_items jsonb;
begin
  select items into v_items from orders where id = p_order_id and customer_id = auth.uid();
  if v_items is null then raise exception 'order not found'; end if;
  update orders set items = (
    select jsonb_agg(case when elem->>'name' = p_item_name and (elem ? 'sub')
      then jsonb_set(
             jsonb_set(elem, '{sub,status}', to_jsonb(case when p_accept then 'accepted' else 'declined' end)),
             '{price}',
             case when p_accept then (elem->'sub'->'price') else (elem->'price') end)
      else elem end)
    from jsonb_array_elements(items) elem)
  where id = p_order_id;
end $$;

-- 6) Permissions ------------------------------------------------------------
grant execute on function public.set_order_price(uuid, numeric, numeric)      to authenticated;
grant execute on function public.set_pharmacy_open(boolean, numeric)          to authenticated;
grant execute on function public.offer_substitute(uuid, text, text, numeric)  to authenticated;
grant execute on function public.respond_substitute(uuid, text, boolean)      to authenticated;

-- 7) Make PostgREST see the new columns right away ---------------------------
notify pgrst, 'reload schema';

-- NOTE: if public_pharmacies is a VIEW over public.pharmacies, add the two new
-- columns to that view too, otherwise the customer side cannot show "closed".
-- Run this only if the view exists and looks like the version below:
--
-- create or replace view public.public_pharmacies as
--   select id, name, address, latitude, longitude, is_open, delivery_radius_km
--   from public.pharmacies
--   where verification_status = 'verified' and phone_verified_at is not null;
-- grant select on public.public_pharmacies to anon, authenticated;
