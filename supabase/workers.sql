-- Worker portal: name + PIN sign-in for factory staff. Run once after phase2.sql. Safe to re-run.
-- Workers are not Supabase users. Everything they do goes through the functions below,
-- which check a short-lived session token and only allow logging production and
-- raw-material in/out. No orders, prices, customers or settings.

create table if not exists public.workers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  pin_hash text not null,
  is_active boolean not null default true,
  failed_attempts integer not null default 0,
  locked_until timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.worker_sessions (
  token_hash text primary key,
  worker_id uuid not null references public.workers(id) on delete cascade,
  expires_at timestamptz not null
);

alter table public.production_logs add column if not exists worker_id uuid references public.workers(id) on delete set null;
alter table public.material_movements add column if not exists worker_id uuid references public.workers(id) on delete set null;

alter table public.workers enable row level security;
alter table public.worker_sessions enable row level security;
drop policy if exists "Admins manage workers" on public.workers;
create policy "Admins manage workers" on public.workers for all using (public.is_admin()) with check (public.is_admin());
-- worker_sessions: no policies — only the functions below touch it.

-- ───────────── Admin: create / update workers ─────────────
create or replace function public.admin_save_worker(p_id uuid, p_name text, p_pin text, p_active boolean)
returns uuid language plpgsql security definer set search_path = public, extensions as $$
declare v_id uuid;
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  if length(trim(coalesce(p_name, ''))) < 2 then raise exception 'Enter the worker''s name'; end if;
  if p_pin is not null and p_pin !~ '^[0-9]{4}$' then raise exception 'PIN must be 4 digits'; end if;

  if p_id is null then
    if p_pin is null then raise exception 'Set a 4-digit PIN'; end if;
    insert into workers (name, pin_hash, is_active)
    values (trim(p_name), crypt(p_pin, gen_salt('bf')), coalesce(p_active, true))
    returning id into v_id;
  else
    update workers set
      name = trim(p_name),
      is_active = coalesce(p_active, is_active),
      pin_hash = case when p_pin is null then pin_hash else crypt(p_pin, gen_salt('bf')) end,
      failed_attempts = case when p_pin is null then failed_attempts else 0 end,
      locked_until = case when p_pin is null then locked_until else null end
    where id = p_id returning id into v_id;
    -- Changing the PIN or switching someone off signs them out everywhere.
    if p_pin is not null or p_active = false then
      delete from worker_sessions where worker_id = p_id;
    end if;
  end if;
  return v_id;
end $$;

-- ───────────── Worker sign-in ─────────────
create or replace function public.worker_names()
returns table (id uuid, name text) language sql stable security definer set search_path = public as $$
  select id, name from workers where is_active order by name;
$$;

-- Returns a session token, or raises a friendly error. 5 wrong PINs lock that name for 15 minutes.
create or replace function public.worker_login(p_worker_id uuid, p_pin text)
returns text language plpgsql security definer set search_path = public, extensions as $$
declare w workers; v_token text;
begin
  select * into w from workers where id = p_worker_id and is_active;
  if not found then raise exception 'Worker not found'; end if;
  if w.locked_until is not null and w.locked_until > now() then
    raise exception 'Too many wrong PINs. Try again in % minutes.', ceil(extract(epoch from w.locked_until - now()) / 60);
  end if;

  if w.pin_hash <> crypt(coalesce(p_pin, ''), w.pin_hash) then
    update workers set
      failed_attempts = failed_attempts + 1,
      locked_until = case when failed_attempts + 1 >= 5 then now() + interval '15 minutes' else null end
    where id = w.id;
    raise exception 'Wrong PIN';
  end if;

  update workers set failed_attempts = 0, locked_until = null where id = w.id;
  delete from worker_sessions where expires_at < now();

  v_token := encode(gen_random_bytes(32), 'hex');
  insert into worker_sessions (token_hash, worker_id, expires_at)
  values (encode(digest(v_token, 'sha256'), 'hex'), w.id, now() + interval '14 hours');
  return v_token;
end $$;

-- Resolves a token to an active worker (or null).
create or replace function public.worker_from_token(p_token text)
returns uuid language sql stable security definer set search_path = public, extensions as $$
  select s.worker_id from worker_sessions s join workers w on w.id = s.worker_id
  where s.token_hash = encode(digest(coalesce(p_token, ''), 'sha256'), 'hex')
    and s.expires_at > now() and w.is_active;
$$;
revoke execute on function public.worker_from_token(text) from public, anon, authenticated;

create or replace function public.worker_logout(p_token text)
returns void language sql security definer set search_path = public, extensions as $$
  delete from worker_sessions where token_hash = encode(digest(coalesce(p_token, ''), 'sha256'), 'hex');
$$;

-- Everything the worker screen needs in one call.
create or replace function public.worker_context(p_token text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare v_worker uuid := worker_from_token(p_token);
begin
  if v_worker is null then return null; end if;
  return jsonb_build_object(
    'worker', (select jsonb_build_object('id', id, 'name', name) from workers where id = v_worker),
    'items', coalesce((select jsonb_agg(jsonb_build_object('id', v.id, 'label', p.name || ' — ' || v.size,
                                                            'cups_per_carton', v.cups_per_carton) order by p.name, v.display_order)
                       from product_variants v join products p on p.id = v.product_id
                       where v.is_active and p.is_active), '[]'::jsonb),
    'machines', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'name', name) order by name)
                          from machines where is_active), '[]'::jsonb),
    'materials', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'name', name, 'unit', unit,
                                                               'stock', current_stock) order by name)
                           from materials where is_active), '[]'::jsonb),
    'today', coalesce((
      select jsonb_agg(e order by e->>'at' desc) from (
        select jsonb_build_object('kind', 'production', 'id', l.id, 'at', l.created_at,
                                  'text', l.item_label || ': ' || l.cups_produced || ' cups, ' || l.cartons_packed || ' cartons') as e
        from production_logs l where l.worker_id = v_worker and l.created_at > now() - interval '24 hours'
        union all
        select jsonb_build_object('kind', 'material', 'id', m.id, 'at', m.created_at,
                                  'text', mt.name || ': ' || case when m.quantity > 0 then '+' else '' end || m.quantity || ' ' || mt.unit)
        from material_movements m join materials mt on mt.id = m.material_id
        where m.worker_id = v_worker and m.created_at > now() - interval '24 hours'
      ) x), '[]'::jsonb)
  );
end $$;

-- ───────────── Worker entries ─────────────
create or replace function public.worker_log_production(
  p_token text, p_variant_id uuid, p_machine_id uuid, p_shift text,
  p_cups integer, p_rejected integer, p_cartons integer, p_notes text)
returns void language plpgsql security definer set search_path = public as $$
declare v_worker uuid := worker_from_token(p_token); v_label text;
begin
  if v_worker is null then raise exception 'Please sign in again'; end if;
  if coalesce(p_cups, 0) < 0 or coalesce(p_rejected, 0) < 0 or coalesce(p_cartons, 0) < 0
     or p_cups > 10000000 or p_cartons > 100000 then
    raise exception 'Check the numbers';
  end if;
  if coalesce(p_cups, 0) = 0 and coalesce(p_cartons, 0) = 0 then raise exception 'Enter cups made or cartons packed'; end if;

  select p.name || ' — ' || v.size into v_label
  from product_variants v join products p on p.id = v.product_id where v.id = p_variant_id and v.is_active;
  if v_label is null then raise exception 'Pick the design and size'; end if;

  insert into production_logs (log_date, shift, machine_id, product_variant_id, item_label,
                               cups_produced, cups_rejected, cartons_packed, notes, operator, worker_id)
  values ((now() at time zone 'Asia/Kolkata')::date,
          case when p_shift in ('day', 'night') then p_shift end,
          (select id from machines where id = p_machine_id and is_active),
          p_variant_id, v_label, coalesce(p_cups, 0), coalesce(p_rejected, 0), coalesce(p_cartons, 0),
          nullif(left(trim(coalesce(p_notes, '')), 500), ''),
          (select name from workers where id = v_worker), v_worker);
end $$;

create or replace function public.worker_material_entry(
  p_token text, p_material_id uuid, p_type text, p_quantity numeric, p_note text)
returns void language plpgsql security definer set search_path = public as $$
declare v_worker uuid := worker_from_token(p_token); v_stock numeric;
begin
  if v_worker is null then raise exception 'Please sign in again'; end if;
  if p_type not in ('in', 'out') then raise exception 'Pick received or used'; end if;
  if p_quantity is null or p_quantity <= 0 or p_quantity > 1000000 then raise exception 'Enter a quantity above 0'; end if;

  select current_stock into v_stock from materials where id = p_material_id and is_active;
  if v_stock is null then raise exception 'Pick a material'; end if;
  if p_type = 'out' and p_quantity > v_stock then raise exception 'Only % in stock', v_stock; end if;

  insert into material_movements (material_id, type, quantity, note, movement_date, worker_id)
  values (p_material_id, p_type, case when p_type = 'in' then p_quantity else -p_quantity end,
          nullif(left(trim(coalesce(p_note, '')), 500), ''), (now() at time zone 'Asia/Kolkata')::date, v_worker);
end $$;

-- Workers can undo their own entries for 2 hours (stock is reversed by the triggers).
create or replace function public.worker_undo(p_token text, p_kind text, p_id uuid)
returns void language plpgsql security definer set search_path = public as $$
declare v_worker uuid := worker_from_token(p_token);
begin
  if v_worker is null then raise exception 'Please sign in again'; end if;
  if p_kind = 'production' then
    delete from production_logs where id = p_id and worker_id = v_worker and created_at > now() - interval '2 hours';
  elsif p_kind = 'material' then
    delete from material_movements where id = p_id and worker_id = v_worker and created_at > now() - interval '2 hours';
  end if;
  if not found then raise exception 'Can only undo your own entries from the last 2 hours'; end if;
end $$;
