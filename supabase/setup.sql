-- Shyam Manufacturers store: full database setup.
-- Run once in a NEW Supabase project: Dashboard → SQL Editor → paste → Run.
-- Safe to re-run.

create extension if not exists pgcrypto;

-- ───────────── Tables ─────────────

create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid not null unique references auth.users(id) on delete cascade,
  email text,
  first_name text,
  last_name text,
  phone text,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.addresses (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  full_name text not null,
  phone text not null,
  address_line_1 text not null,
  address_line_2 text,
  landmark text,
  city text not null,
  state text not null,
  country text not null default 'India',
  postal_code text not null,
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  image_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.collections (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  banner_image_url text,
  thumbnail_image_url text,
  is_featured boolean not null default false,
  is_active boolean not null default true,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  sku text not null unique,
  category_id uuid references public.categories(id) on delete set null,
  short_description text,
  description text,
  fabric text,             -- shown as "Material" (e.g. 180 GSM paperboard)
  care_instructions text,  -- shown as "Details"
  price numeric(10,2) not null default 0 check (price >= 0),
  compare_at_price numeric(10,2),
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  is_featured boolean not null default false,
  is_new_arrival boolean not null default false,
  is_best_seller boolean not null default false,
  is_active boolean not null default true,
  seo_title text,
  seo_description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  image_url text not null,
  alt_text text,
  display_order integer not null default 0,
  is_primary boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  sku text,
  size text,
  color text,
  price numeric(10,2),
  stock_quantity integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.product_collections (
  product_id uuid not null references public.products(id) on delete cascade,
  collection_id uuid not null references public.collections(id) on delete cascade,
  primary key (product_id, collection_id)
);

create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  description text,
  discount_type text not null check (discount_type in ('percentage', 'fixed')),
  discount_value numeric(10,2) not null check (discount_value >= 0),
  minimum_order_amount numeric(10,2) not null default 0,
  maximum_discount_amount numeric(10,2),
  usage_limit integer,
  usage_count integer not null default 0,
  per_customer_limit integer not null default 1,
  starts_at timestamptz,
  expires_at timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  profile_id uuid references public.profiles(id) on delete set null,
  shipping_address_id uuid references public.addresses(id) on delete set null,
  subtotal numeric(10,2) not null default 0,
  discount numeric(10,2) not null default 0,
  shipping_charge numeric(10,2) not null default 0,
  tax numeric(10,2) not null default 0,
  total numeric(10,2) not null default 0,
  payment_method text,
  payment_status text not null default 'pending' check (payment_status in ('pending','paid','failed','refunded')),
  order_status text not null default 'pending' check (order_status in ('pending','confirmed','processing','shipped','delivered','cancelled')),
  coupon_id uuid references public.coupons(id) on delete set null,
  coupon_code text,
  customer_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_variant_id uuid references public.product_variants(id) on delete set null,
  product_name text not null,
  product_sku text,
  size text,
  color text,
  unit_price numeric(10,2) not null,
  quantity integer not null check (quantity > 0),
  total_price numeric(10,2) not null,
  created_at timestamptz not null default now()
);

create table if not exists public.banners (
  id uuid primary key default gen_random_uuid(),
  title text,
  subtitle text,
  button_text text,
  button_link text,
  image_url text,
  mobile_image_url text,
  background_color text,
  position text not null check (position in ('hero','announcement','collection','promotion')),
  display_order integer not null default 0,
  starts_at timestamptz,
  ends_at timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.store_settings (
  id integer primary key default 1 check (id = 1),
  store_name text default 'Shyam Manufacturers',
  store_email text default '',
  store_phone text default '+91 76963 49227',
  whatsapp_number text default '917696349227',
  store_description text default '',
  store_address text default 'Samana, Punjab, India',
  instagram_url text default 'https://instagram.com/shyam.manufacturers',
  website_url text default 'https://www.shyammanufacturers.com',
  shipping_charge numeric default 0,
  free_shipping_above numeric default 0,
  minimum_order_value numeric default 0,
  tax_percent numeric default 0,
  updated_at timestamptz default now()
);
insert into public.store_settings (id) values (1) on conflict (id) do nothing;

-- ───────────── Helpers ─────────────

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles
                 where auth_user_id = auth.uid() and role = 'admin' and is_active);
$$;

create or replace function public.my_profile_id() returns uuid
language sql stable security definer set search_path = public as $$
  select id from profiles where auth_user_id = auth.uid();
$$;

-- New sign-ups get a customer profile automatically.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (auth_user_id, email, first_name, last_name)
  values (new.id, new.email,
          new.raw_user_meta_data->>'first_name',
          new.raw_user_meta_data->>'last_name')
  on conflict (auth_user_id) do nothing;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Customer confirms their own pending order on the success page.
create or replace function public.auto_confirm_order(p_order_id uuid) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  update orders set order_status = 'confirmed', updated_at = now()
  where id = p_order_id and profile_id = my_profile_id() and order_status = 'pending';
  return found;
end $$;

-- Counts a coupon use without letting customers edit the coupons table.
create or replace function public.redeem_coupon(p_coupon_id uuid) returns void
language sql security definer set search_path = public as $$
  update coupons set usage_count = usage_count + 1
  where id = p_coupon_id
    and exists (select 1 from orders where coupon_id = p_coupon_id and profile_id = my_profile_id());
$$;

-- ───────────── Row-level security ─────────────

do $$
declare t text;
begin
  foreach t in array array['profiles','addresses','categories','collections','products',
    'product_images','product_variants','product_collections','coupons','orders',
    'order_items','banners','store_settings'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "Admins manage %1$s" on public.%1$I', t);
    execute format('create policy "Admins manage %1$s" on public.%1$I for all using (public.is_admin()) with check (public.is_admin())', t);
  end loop;
end $$;

-- Storefront reads
drop policy if exists "Public reads active categories" on public.categories;
create policy "Public reads active categories" on public.categories for select using (is_active);
drop policy if exists "Public reads active collections" on public.collections;
create policy "Public reads active collections" on public.collections for select using (is_active);
drop policy if exists "Public reads active products" on public.products;
create policy "Public reads active products" on public.products for select using (is_active);
drop policy if exists "Public reads product images" on public.product_images;
create policy "Public reads product images" on public.product_images for select using (true);
drop policy if exists "Public reads active variants" on public.product_variants;
create policy "Public reads active variants" on public.product_variants for select using (is_active);
drop policy if exists "Public reads product collections" on public.product_collections;
create policy "Public reads product collections" on public.product_collections for select using (true);
drop policy if exists "Public reads active banners" on public.banners;
create policy "Public reads active banners" on public.banners for select using (is_active);
drop policy if exists "Public reads active coupons" on public.coupons;
create policy "Public reads active coupons" on public.coupons for select using (is_active);
drop policy if exists "Public reads store settings" on public.store_settings;
create policy "Public reads store settings" on public.store_settings for select using (true);

-- Customers: own profile, addresses, orders
drop policy if exists "Users read own profile" on public.profiles;
create policy "Users read own profile" on public.profiles for select using (auth_user_id = auth.uid());
drop policy if exists "Users update own profile" on public.profiles;
create policy "Users update own profile" on public.profiles for update
  using (auth_user_id = auth.uid()) with check (auth_user_id = auth.uid());
-- Customers may only change their name/phone, never role or is_active.
revoke update on public.profiles from anon, authenticated;
grant update (first_name, last_name, phone, updated_at) on public.profiles to authenticated;

drop policy if exists "Users manage own addresses" on public.addresses;
create policy "Users manage own addresses" on public.addresses for all
  using (profile_id = public.my_profile_id()) with check (profile_id = public.my_profile_id());

drop policy if exists "Users read own orders" on public.orders;
create policy "Users read own orders" on public.orders for select using (profile_id = public.my_profile_id());
drop policy if exists "Users place own pending orders" on public.orders;
create policy "Users place own pending orders" on public.orders for insert
  with check (profile_id = public.my_profile_id() and order_status = 'pending' and payment_status = 'pending');
drop policy if exists "Users delete own pending orders" on public.orders;
create policy "Users delete own pending orders" on public.orders for delete
  using (profile_id = public.my_profile_id() and order_status = 'pending');

drop policy if exists "Users read own order items" on public.order_items;
create policy "Users read own order items" on public.order_items for select
  using (exists (select 1 from orders o where o.id = order_id and o.profile_id = public.my_profile_id()));
drop policy if exists "Users add items to own pending orders" on public.order_items;
create policy "Users add items to own pending orders" on public.order_items for insert
  with check (exists (select 1 from orders o where o.id = order_id
                      and o.profile_id = public.my_profile_id() and o.order_status = 'pending'));

-- ───────────── Image storage ─────────────

insert into storage.buckets (id, name, public) values ('products', 'products', true), ('banners', 'banners', true)
on conflict (id) do nothing;

drop policy if exists "Admins upload store images" on storage.objects;
create policy "Admins upload store images" on storage.objects for insert
  with check (bucket_id in ('products','banners') and public.is_admin());
drop policy if exists "Admins change store images" on storage.objects;
create policy "Admins change store images" on storage.objects for update
  using (bucket_id in ('products','banners') and public.is_admin());
drop policy if exists "Admins delete store images" on storage.objects;
create policy "Admins delete store images" on storage.objects for delete
  using (bucket_id in ('products','banners') and public.is_admin());

-- ───────────── Make yourself admin ─────────────
-- 1. Sign up on the site with your email.  2. Run this with that email:
-- update public.profiles set role = 'admin' where email = 'you@example.com';
