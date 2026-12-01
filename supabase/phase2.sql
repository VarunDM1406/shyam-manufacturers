-- Phase 2: raw materials, production log, dispatch. Run once after phase1.sql. Safe to re-run.

-- ───────────── Raw materials ─────────────
create table if not exists public.materials (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null default 'other'
    check (category in ('paperboard', 'bottom_reel', 'pe_film', 'carton', 'ink', 'other')),
  unit text not null default 'kg' check (unit in ('kg', 'rolls', 'pcs', 'litres', 'sheets')),
  gsm integer check (gsm > 0),
  current_stock numeric(12,2) not null default 0,
  reorder_level numeric(12,2) not null default 0 check (reorder_level >= 0),
  notes text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Every stock change is a movement, so stock always has a history.
-- quantity is signed: + received, - used. 'adjust' is a stock-count correction.
create table if not exists public.material_movements (
  id uuid primary key default gen_random_uuid(),
  material_id uuid not null references public.materials(id) on delete cascade,
  type text not null check (type in ('in', 'out', 'adjust')),
  quantity numeric(12,2) not null check (quantity <> 0),
  supplier text,
  rate numeric(12,2) check (rate >= 0),
  note text,
  movement_date date not null default current_date,
  created_at timestamptz not null default now(),
  check ((type = 'in' and quantity > 0) or (type = 'out' and quantity < 0) or type = 'adjust')
);
create index if not exists material_movements_material_idx on public.material_movements (material_id, movement_date desc);

create or replace function public.apply_material_movement() returns trigger
language plpgsql set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    update materials set current_stock = current_stock + new.quantity, updated_at = now() where id = new.material_id;
    return new;
  else
    update materials set current_stock = current_stock - old.quantity, updated_at = now() where id = old.material_id;
    return old;
  end if;
end $$;
drop trigger if exists material_movement_stock on public.material_movements;
create trigger material_movement_stock after insert or delete on public.material_movements
  for each row execute function public.apply_material_movement();

-- ───────────── Production ─────────────
create table if not exists public.machines (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.production_logs (
  id uuid primary key default gen_random_uuid(),
  log_date date not null default current_date,
  shift text check (shift in ('day', 'night')),
  machine_id uuid references public.machines(id) on delete set null,
  product_variant_id uuid references public.product_variants(id) on delete set null,
  item_label text not null,             -- e.g. "Teacafe — 150 ml", kept even if the size is deleted
  cups_produced integer not null check (cups_produced >= 0),
  cups_rejected integer not null default 0 check (cups_rejected >= 0),
  cartons_packed integer not null default 0 check (cartons_packed >= 0),
  operator text,
  notes text,
  created_at timestamptz not null default now()
);
create index if not exists production_logs_date_idx on public.production_logs (log_date desc);

-- Packed cartons go straight into finished-goods stock for that size.
create or replace function public.apply_production_stock() returns trigger
language plpgsql set search_path = public as $$
begin
  if tg_op = 'INSERT' and new.product_variant_id is not null and new.cartons_packed > 0 then
    update product_variants set stock_quantity = stock_quantity + new.cartons_packed where id = new.product_variant_id;
  elsif tg_op = 'DELETE' and old.product_variant_id is not null and old.cartons_packed > 0 then
    update product_variants set stock_quantity = greatest(0, stock_quantity - old.cartons_packed) where id = old.product_variant_id;
  end if;
  return coalesce(new, old);
end $$;
drop trigger if exists production_stock on public.production_logs;
create trigger production_stock after insert or delete on public.production_logs
  for each row execute function public.apply_production_stock();

-- ───────────── Dispatch ─────────────
alter table public.orders
  add column if not exists transporter text,
  add column if not exists vehicle_number text,
  add column if not exists lr_number text,
  add column if not exists dispatched_on date,
  add column if not exists dispatch_note text,
  add column if not exists stock_deducted boolean not null default false;

-- Takes an order's cartons out of finished stock exactly once.
create or replace function public.deduct_order_stock(p_order_id uuid) returns boolean
language plpgsql set search_path = public as $$
begin
  if not public.is_admin() then
    raise exception 'not allowed';
  end if;

  update orders set stock_deducted = true
  where id = p_order_id and stock_deducted = false;
  if not found then
    return false;
  end if;

  update product_variants v
  set stock_quantity = greatest(0, v.stock_quantity - i.qty)
  from (select product_variant_id, sum(quantity) as qty
        from order_items where order_id = p_order_id and product_variant_id is not null
        group by product_variant_id) i
  where v.id = i.product_variant_id;

  return true;
end $$;

-- ───────────── Access: admins only ─────────────
do $$
declare t text;
begin
  foreach t in array array['materials', 'material_movements', 'machines', 'production_logs'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "Admins manage %1$s" on public.%1$I', t);
    execute format('create policy "Admins manage %1$s" on public.%1$I for all using (public.is_admin()) with check (public.is_admin())', t);
  end loop;
end $$;

-- Keep the products list's total stock in step after production or dispatch.
create or replace function public.sync_product_stock() returns trigger
language plpgsql set search_path = public as $$
begin
  update products p set stock_quantity = coalesce((
    select sum(stock_quantity) from product_variants where product_id = p.id and is_active
  ), 0)
  where p.id = coalesce(new.product_id, old.product_id)
    and exists (select 1 from product_variants where product_id = p.id);
  return coalesce(new, old);
end $$;
drop trigger if exists variant_stock_sync on public.product_variants;
create trigger variant_stock_sync after insert or update of stock_quantity, is_active or delete on public.product_variants
  for each row execute function public.sync_product_stock();

-- Starter materials (set stock with "Stock in" in Admin → Materials).
insert into public.materials (name, category, unit, gsm, reorder_level)
select * from (values
  ('Paperboard 180 GSM (PE coated)', 'paperboard', 'kg', 180, 500),
  ('Paperboard 210 GSM (PE coated)', 'paperboard', 'kg', 210, 500),
  ('Bottom reel', 'bottom_reel', 'kg', null::int, 100),
  ('Corrugated cartons', 'carton', 'pcs', null::int, 200)
) as m(name, category, unit, gsm, reorder_level)
where not exists (select 1 from public.materials);

-- One-time: bring each product's total stock in line with its sizes.
update public.products p set stock_quantity = coalesce((
  select sum(stock_quantity) from public.product_variants where product_id = p.id and is_active
), 0)
where exists (select 1 from public.product_variants where product_id = p.id);
