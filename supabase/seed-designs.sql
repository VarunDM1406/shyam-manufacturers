-- Starter data: your 8 existing cup designs. Run once in the SQL Editor after setup.sql.
-- Prices are 0 — set real prices in Admin → Products before going live.

insert into public.categories (name, slug, description) values
  ('Paper Cups', 'paper-cups', 'Food-safe printed paper cups for tea, coffee and cold drinks.')
on conflict (slug) do nothing;

insert into public.collections (name, slug, description, is_featured, display_order) values
  ('Tea Cups', 'tea-cups', 'Designs made for chai and tea counters.', true, 1),
  ('Coffee Cups', 'coffee-cups', 'Designs made for coffee service.', true, 2),
  ('Cold Drinks', 'cold-drinks', 'Designs for juice and cold drinks.', false, 3)
on conflict (slug) do nothing;

with d(name, slug, sku, file, material, details, collection, featured) as (values
  ('Sweet Smile',          'sweet-smile',       'SM-SWEET-SMILE',  'sweet-smile',       '180 GSM paperboard', '150 ml',               'tea-cups',    true),
  ('Strong Coffee',        'strong-coffee',     'SM-STRONG-COFFEE','strong-coffee',     'Premium paperboard', 'Premium cup design',   'coffee-cups', true),
  ('Teacafe',              'teacafe',           'SM-TEACAFE',      'teacafe',           '180 GSM paperboard', '150 ml',               'tea-cups',    true),
  ('Coffee Time',          'coffee-time',       'SM-COFFEE-TIME',  'coffee-time',       'Premium paperboard', 'Premium cup design',   'coffee-cups', true),
  ('Tea Break',            'tea-break',         'SM-TEA-BREAK',    'tea-break',         '180 GSM paperboard', '200 ml',               'tea-cups',    false),
  ('Coffee Break (Red)',   'coffee-break-red',  'SM-CB-RED',       'coffee-break-red',  '180 / 210 GSM paperboard', 'Coffee Break design', 'coffee-cups', false),
  ('Coffee Break (Gold)',  'coffee-break-gold', 'SM-CB-GOLD',      'coffee-break-gold', '180 GSM paperboard', '200 ml',               'coffee-cups', false),
  ('Juice',                'juice',             'SM-JUICE',        'juice',             'Premium paperboard', 'Premium cup design',   'cold-drinks', false)
),
ins as (
  insert into public.products (name, slug, sku, category_id, short_description, fabric, care_instructions, price, stock_quantity, is_featured, is_active, seo_title)
  select d.name, d.slug, d.sku, (select id from public.categories where slug = 'paper-cups'),
         d.name || ' printed paper cup — food-safe, made in Samana, Punjab.',
         d.material, d.details, 0, 1000, d.featured, true,
         d.name || ' Paper Cup | Shyam Manufacturers'
  from d
  on conflict (slug) do nothing
  returning id, slug
),
img as (
  insert into public.product_images (product_id, image_url, alt_text, is_primary, display_order)
  select ins.id, '/assets/catalogue/' || d.file || '.jpg', d.name || ' paper cup design', true, 0
  from ins join d using (slug)
)
insert into public.product_collections (product_id, collection_id)
select ins.id, c.id from ins join d using (slug) join public.collections c on c.slug = d.collection;
