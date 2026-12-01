-- Data clean-up (safe to re-run).
-- 1. Starter descriptions had a dash garbled when pasted.
update public.products
set short_description = name || ' printed paper cup. Food-safe, made in Samana, Punjab.'
where short_description like name || ' printed paper cup %';

-- 2. "Details" held one size (e.g. 150 ml) but every design now has 3 sizes.
update public.products set care_instructions = null
where care_instructions in ('150 ml', '200 ml', '250 ml');

-- 3. Product totals = sum of their sizes' stock.
update public.products p set stock_quantity = coalesce((
  select sum(stock_quantity) from public.product_variants where product_id = p.id and is_active
), 0)
where exists (select 1 from public.product_variants where product_id = p.id);
