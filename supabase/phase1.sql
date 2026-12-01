-- Phase 1: sell by carton and size, enquiry inbox, GST details.
-- Run once in the SQL Editor (after setup.sql). Safe to re-run.

-- Sizes (product_variants) are sold per carton.
alter table public.product_variants
  add column if not exists cups_per_carton integer check (cups_per_carton > 0),
  add column if not exists display_order integer not null default 0;

alter table public.products
  add column if not exists min_order_cartons integer not null default 1 check (min_order_cartons >= 1);

-- Business + GST details on orders.
alter table public.orders
  add column if not exists business_name text,
  add column if not exists gstin text;

alter table public.order_items
  add column if not exists cups_per_carton integer;

-- Seller details for the GST invoice (set them in Admin → Settings).
alter table public.store_settings
  add column if not exists gstin text default '',
  add column if not exists store_state text default 'Punjab',
  add column if not exists hsn_code text default '4823',
  add column if not exists low_stock_cartons integer default 20;

-- Enquiries: contact form, bulk quotes, custom print requests.
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  type text not null default 'contact' check (type in ('contact', 'bulk_quote', 'custom_print')),
  name text not null,
  phone text not null,
  email text,
  business_name text,
  city text,
  product_name text,
  size text,
  quantity_cartons integer,
  message text,
  status text not null default 'new' check (status in ('new', 'quoted', 'won', 'lost')),
  admin_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.enquiries enable row level security;
drop policy if exists "Admins manage enquiries" on public.enquiries;
create policy "Admins manage enquiries" on public.enquiries for all
  using (public.is_admin()) with check (public.is_admin());
-- Anyone can send an enquiry, but only as 'new' with no admin note.
drop policy if exists "Anyone can send an enquiry" on public.enquiries;
create policy "Anyone can send an enquiry" on public.enquiries for insert
  with check (status = 'new' and admin_note is null);

-- Give every design the three standard sizes (prices stay "on request" until set in Admin).
insert into public.product_variants (product_id, sku, size, price, stock_quantity, display_order, is_active)
select p.id, p.sku || '-' || s.ml, s.ml || ' ml', 0, 0, s.ord, true
from public.products p
cross join (values ('150', 1), ('200', 2), ('250', 3)) as s(ml, ord)
where not exists (select 1 from public.product_variants v where v.product_id = p.id);
