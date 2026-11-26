-- Phase 2: Row Level Security (RLS) and public RPCs
-- Enforces I3 (public field allowlist), I4 (no anon SELECT on tables), and I7 (random ticket codes).

alter table categories    enable row level security;
alter table admins        enable row level security;
alter table tickets       enable row level security;
alter table ticket_events enable row level security;
alter table activities    enable row level security;
alter table app_settings  enable row level security;

revoke all on categories, admins, tickets, ticket_events, activities, app_settings from anon;

-- Admin: full access on all tables (non-admin authenticated users receive zero rows).
create policy admin_all on tickets       for all using (is_admin()) with check (is_admin());
create policy admin_all on ticket_events for all using (is_admin()) with check (is_admin());
create policy admin_all on activities    for all using (is_admin()) with check (is_admin());
create policy admin_all on app_settings  for all using (is_admin()) with check (is_admin());
create policy admin_all on admins        for all using (is_admin()) with check (is_admin());
create policy admin_all on categories    for all using (is_admin()) with check (is_admin());

-- Generates a non-sequential random ticket code matching ^LK-[2-9A-HJKMNP-TV-Z]{6}$ (I7).
-- pgcrypto lives in the extensions schema on Supabase.
create or replace function generate_ticket_code() returns text
language plpgsql
set search_path = public, extensions
as $$
declare
  alphabet constant text := '23456789ABCDEFGHJKMNPQRSTVWXYZ';
  result text;
  i int;
begin
  loop
    result := 'LK-';
    for i in 1..6 loop
      result := result || substr(alphabet, 1 + (get_byte(gen_random_bytes(1), 0) % length(alphabet)), 1);
    end loop;
    exit when not exists (select 1 from tickets where code = result);
  end loop;
  return result;
end;
$$;

-- Returns active ticket categories without opening SELECT on categories to anon (I4).
create or replace function list_ticket_categories()
returns table (
  id int,
  name text,
  sort_order int
)
language sql
stable
security definer
set search_path = public
as $$
  select c.id, c.name, c.sort_order
  from categories c
  where c.kind = 'ticket'
    and c.active = true
  order by c.sort_order asc, c.id asc;
$$;

-- Public ticket submission RPC; returns only the generated ticket code.
create or replace function create_ticket(
  p_category_id int,
  p_description text,
  p_location_hint text default null,
  p_reporter_name text default null,
  p_reporter_phone text default null,
  p_photo_path text default null
)
returns text
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_description    text := btrim(coalesce(p_description, ''));
  v_location_hint  text := nullif(btrim(coalesce(p_location_hint, '')), '');
  v_reporter_name  text := nullif(btrim(coalesce(p_reporter_name, '')), '');
  v_reporter_phone text := nullif(btrim(coalesce(p_reporter_phone, '')), '');
  v_photo_path     text := nullif(btrim(coalesce(p_photo_path, '')), '');
  v_ticket_id      uuid;
  v_code           text;
begin
  if not exists (
    select 1
    from categories c
    where c.id = p_category_id
      and c.kind = 'ticket'
      and c.active = true
  ) then
    raise exception 'Invalid or inactive ticket category';
  end if;

  if char_length(v_description) < 5 or char_length(v_description) > 1000 then
    raise exception 'Description must be between 5 and 1000 characters';
  end if;

  if v_location_hint is not null and char_length(v_location_hint) > 200 then
    raise exception 'Location hint must be 200 characters or fewer';
  end if;

  if v_reporter_name is not null and char_length(v_reporter_name) > 100 then
    raise exception 'Reporter name must be 100 characters or fewer';
  end if;

  if v_reporter_phone is not null and char_length(v_reporter_phone) > 20 then
    raise exception 'Reporter phone must be 20 characters or fewer';
  end if;

  v_code := generate_ticket_code();

  insert into tickets (
    code,
    category_id,
    description,
    location_hint,
    reporter_name,
    reporter_phone,
    photo_path,
    status,
    source
  )
  values (
    v_code,
    p_category_id,
    v_description,
    v_location_hint,
    v_reporter_name,
    v_reporter_phone,
    v_photo_path,
    'received',
    'self'
  )
  returning id into v_ticket_id;

  insert into ticket_events (
    ticket_id,
    from_status,
    to_status
  )
  values (
    v_ticket_id,
    null,
    'received'
  );

  return v_code;
end;
$$;

-- Public status lookup RPC; never exposes description, photo, PII, location, or admin notes (I3).
create or replace function get_ticket_public(p_code text)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_code   text := upper(btrim(coalesce(p_code, '')));
  v_result jsonb;
begin
  if v_code !~ '^LK-[2-9A-HJKMNP-TV-Z]{6}$' then
    return null;
  end if;

  select jsonb_build_object(
    'code', t.code,
    'category', c.name,
    'status', t.status,
    'created_at', t.created_at,
    'updated_at', t.updated_at,
    'resolved_at', t.resolved_at,
    'events', coalesce(
      (
        select jsonb_agg(
          jsonb_build_object(
            'to_status', e.to_status,
            'created_at', e.created_at
          )
          order by e.created_at asc
        )
        from ticket_events e
        where e.ticket_id = t.id
      ),
      '[]'::jsonb
    )
  )
  into v_result
  from tickets t
  join categories c on c.id = t.category_id
  where t.code = v_code;

  return v_result;
end;
$$;

-- Lock down execute privileges and explicitly grant public RPCs to anon and authenticated.
revoke all on function generate_ticket_code() from public, anon;
grant execute on function generate_ticket_code() to authenticated;

revoke all on function list_ticket_categories() from public;
revoke all on function create_ticket(int, text, text, text, text, text) from public;
revoke all on function get_ticket_public(text) from public;

grant execute on function list_ticket_categories() to anon, authenticated;
grant execute on function create_ticket(int, text, text, text, text, text) to anon, authenticated;
grant execute on function get_ticket_public(text) to anon, authenticated;
