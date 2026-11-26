-- Phase 2: Core schema for LingkunganLog
-- Enums, tables, indexes, and admin check helper.

create type ticket_status as enum ('received', 'in_progress', 'done');
create type category_kind as enum ('activity', 'ticket');
create type ticket_source as enum ('self', 'assisted');

create table categories (
  id         serial primary key,
  kind       category_kind not null,
  name       text not null,
  sort_order int not null default 0,
  active     boolean not null default true,
  unique (kind, name)
);

create table admins (
  user_id      uuid primary key references auth.users(id) on delete cascade,
  display_name text not null
);

-- Used by RLS policies to verify the authenticated user is a registered admin.
create or replace function is_admin() returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from admins where user_id = auth.uid());
$$;

create table tickets (
  id             uuid primary key default gen_random_uuid(),
  code           text not null unique,
  category_id    int not null references categories(id),
  description    text not null check (char_length(description) between 5 and 1000),
  location_hint  text check (char_length(location_hint) <= 200),
  reporter_name  text check (char_length(reporter_name) <= 100),
  reporter_phone text check (char_length(reporter_phone) <= 20),
  photo_path     text,
  status         ticket_status not null default 'received',
  source         ticket_source not null default 'self',
  is_demo        boolean not null default false,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  resolved_at    timestamptz
);

create table ticket_events (
  id          uuid primary key default gen_random_uuid(),
  ticket_id   uuid not null references tickets(id) on delete cascade,
  from_status ticket_status,
  to_status   ticket_status not null,
  note        text check (char_length(note) <= 500), -- admin-only, never public (I3)
  created_by  uuid references auth.users(id),
  created_at  timestamptz not null default now()
);

create table activities (
  id            uuid primary key default gen_random_uuid(),
  activity_date date not null,
  start_time    time,
  end_time      time,
  category_id   int not null references categories(id),
  description   text not null check (char_length(description) between 3 and 1000),
  photo_path    text,
  is_demo       boolean not null default false,
  created_by    uuid references auth.users(id),
  created_at    timestamptz not null default now()
);

create table app_settings ( -- used for report header in phase 8
  key   text primary key,
  value text not null
);

create index tickets_status_idx on tickets(status);
create index tickets_created_at_idx on tickets(created_at desc);
create index ticket_events_ticket_id_idx on ticket_events(ticket_id, created_at asc);
create index activities_date_idx on activities(activity_date desc);
