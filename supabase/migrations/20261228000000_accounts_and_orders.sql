-- Accounts and orders.
-- Shops can read their own rows. They can't write orders directly: every change goes through the
-- functions below, so prices, delivery codes and order states are always decided here, not in the browser.

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

-- One profile per login. Role is changed only from the Supabase dashboard (or by an admin function later).
create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  role text not null default 'shop' check (role in ('shop', 'rider', 'admin')),
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
revoke all on public.profiles from anon, authenticated;
grant select, update (name) on public.profiles to authenticated;
create policy "Read own profile" on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy "Rename own profile" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- Only the name is taken from sign-up data. Anything else in there, such as a role, is ignored.
create function private.new_profile() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, name) values (new.id,
    coalesce(nullif(left(btrim(new.raw_user_meta_data ->> 'name'), 80), ''), nullif(left(split_part(new.email, '@', 1), 80), ''), 'My shop'));
  return new;
end $$;
create trigger on_signup after insert on auth.users for each row execute function private.new_profile();

-- Road distances between the towns we cover. Same numbers as lib/routes.json.
create table private.distances (a text, b text, km numeric(5,1) not null, primary key (a, b));
insert into private.distances values
  ('asese','asese',1.5),
  ('asese','ibafo',6.6),
  ('asese','magboro',8.1),
  ('ibafo','ibafo',1.7),
  ('ibafo','magboro',5),
  ('loburo','asese',9.4),
  ('loburo','ibafo',12.7),
  ('loburo','loburo',1.4),
  ('loburo','magboro',15.9),
  ('loburo','pakuro',4.3),
  ('magboro','magboro',1.3),
  ('mowe','asese',1.7),
  ('mowe','ibafo',5.5),
  ('mowe','loburo',7.6),
  ('mowe','magboro',9.1),
  ('mowe','mowe',1.2),
  ('mowe','ofada',12.8),
  ('mowe','pakuro',3.4),
  ('ofada','asese',14.1),
  ('ofada','ibafo',17.9),
  ('ofada','loburo',5.2),
  ('ofada','magboro',20.4),
  ('ofada','ofada',1.3),
  ('ofada','pakuro',9.5),
  ('pakuro','asese',5.3),
  ('pakuro','ibafo',12.7),
  ('pakuro','magboro',11.8),
  ('pakuro','pakuro',1.5);

create table public.orders (
  id uuid primary key,
  shop_id uuid not null default auth.uid() references public.profiles on delete cascade,
  status text not null default 'active' check (status in ('active', 'delivered', 'returned', 'cancelled')),
  pickup text not null check (char_length(btrim(pickup)) between 1 and 200),
  pickup_area text not null,
  dropoff text not null check (char_length(btrim(dropoff)) between 1 and 200),
  dropoff_area text not null,
  item text not null default '' check (char_length(item) <= 60),
  value int not null check (value between 1 and 100000),
  recipient text not null check (char_length(btrim(recipient)) between 1 and 80),
  phone text not null check (phone ~ '^[+]?[0-9 -]{10,17}$'),
  note text not null default '' check (char_length(note) <= 120),
  cover boolean not null default false,
  promo boolean not null default false,
  vehicle text not null check (vehicle in ('economy', 'business', 'premium')),
  payer text not null check (payer in ('shop', 'customer')),
  collect int not null default 0 check (collect between 0 and 100000),
  km numeric(5,1) not null,
  total int not null,
  return_fee int not null,
  charged int,                       -- what it finally cost, set when the order closes
  code text not null,
  demo_rider int not null default 0, -- stands in for a real rider until riders have accounts
  retried boolean not null default false,
  searched_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  closed_at timestamptz,
  stars int check (stars between 1 and 5)
);
create index orders_by_shop on public.orders (shop_id, status, created_at desc);
alter table public.orders enable row level security;
revoke all on public.orders from anon, authenticated;
grant select on public.orders to authenticated;
create policy "Read own orders" on public.orders for select to authenticated using (shop_id = (select auth.uid()));

-- Fees must match FEES in lib/trip.ts, which shows the price before booking. This is the price that counts.
-- The app picks p_id, so sending the same request twice places one order.
create function public.place_order(
  p_id uuid, p_pickup text, p_pickup_area text, p_dropoff text, p_dropoff_area text, p_item text, p_value int,
  p_recipient text, p_phone text, p_note text, p_cover boolean, p_promo boolean, p_vehicle text, p_payer text, p_collect int
) returns public.orders language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid(); o public.orders; v_km numeric; v_ride int; v_rate numeric; v_code text; v_live int;
begin
  if me is null then raise exception 'Not signed in' using errcode = '42501'; end if;
  perform 1 from public.profiles where id = me for update; -- one booking at a time per shop, so codes can't clash
  select * into o from public.orders where id = p_id;
  if found then
    if o.shop_id <> me then raise exception 'Order not found' using errcode = 'P0002'; end if;
    return o;
  end if;
  select km into v_km from private.distances where (a = p_pickup_area and b = p_dropoff_area) or (a = p_dropoff_area and b = p_pickup_area);
  if v_km is null then raise exception 'We do not cover that town' using errcode = '22023'; end if;
  v_rate := case p_vehicle when 'economy' then 1 when 'business' then 1.3 when 'premium' then 1.6 end;
  v_ride := round((1000 + greatest(0, v_km - 2) * 150) * v_rate / 50) * 50;
  loop
    v_code := (1000 + ('x' || substr(md5(gen_random_uuid()::text), 1, 8))::bit(32)::bigint % 9000)::text;
    exit when not exists (select 1 from public.orders where shop_id = me and status = 'active' and code = v_code);
  end loop;
  select count(*) into v_live from public.orders where shop_id = me and status = 'active';
  if v_live >= 50 then raise exception 'Too many orders on the way' using errcode = '22023'; end if;
  insert into public.orders (id, shop_id, pickup, pickup_area, dropoff, dropoff_area, item, value, recipient, phone, note, cover, promo, vehicle, payer, collect, km, total, return_fee, code, demo_rider)
  values (p_id, me, p_pickup, p_pickup_area, p_dropoff, p_dropoff_area, coalesce(p_item, ''), p_value, p_recipient, p_phone, coalesce(p_note, ''),
    coalesce(p_cover, false), coalesce(p_promo, false), p_vehicle, p_payer, coalesce(p_collect, 0), v_km,
    v_ride + 300 + case when p_cover then greatest(200, round(p_value * 0.02 / 50) * 50) else 0 end - case when p_promo then 500 else 0 end,
    round(v_ride * 0.5 / 50) * 50, v_code, v_live)
  returning * into o;
  return o;
end $$;

create function public.change_rider(p_id uuid) returns void language plpgsql security definer set search_path = '' as $$
begin
  update public.orders set demo_rider = demo_rider + 1, retried = true, searched_at = now()
  where id = p_id and shop_id = auth.uid() and status = 'active';
  if not found then raise exception 'Order not found' using errcode = 'P0002'; end if;
end $$;

-- Delivered needs the customer's code. Until riders have accounts, the shop closes its own orders.
create function public.close_order(p_id uuid, p_status text, p_code text default null) returns void language plpgsql security definer set search_path = '' as $$
declare o public.orders;
begin
  select * into o from public.orders where id = p_id and shop_id = auth.uid() and status = 'active' for update;
  if not found then raise exception 'Order not found' using errcode = 'P0002'; end if;
  if p_status is null or p_status not in ('delivered', 'returned', 'cancelled') then raise exception 'Unknown status' using errcode = '22023'; end if;
  if p_status = 'delivered' and p_code is distinct from o.code then raise exception 'Wrong delivery code' using errcode = '22023'; end if;
  update public.orders set status = p_status, closed_at = now(),
    charged = case p_status when 'delivered' then total when 'returned' then total + return_fee else 0 end
  where id = p_id;
end $$;

create function public.rate_order(p_id uuid, p_stars int) returns void language sql security definer set search_path = '' as $$
  update public.orders set stars = p_stars where id = p_id and shop_id = auth.uid() and status in ('delivered', 'returned');
$$;

-- Postgres lets everyone run new functions by default. Only signed-in people may run these.
revoke execute on all functions in schema private from public, anon, authenticated;
revoke execute on function public.place_order, public.change_rider, public.close_order, public.rate_order from public, anon;
grant execute on function public.place_order, public.change_rider, public.close_order, public.rate_order to authenticated;
