-- Phase 3 fix: Grant table, sequence, and helper function privileges to authenticated and service_role.
-- Keeps `anon` completely revoked on all tables (I4); RLS (`is_admin()`) continues to isolate non-admin users.

grant usage on schema public to authenticated, service_role;

grant select, insert, update, delete on table
  categories,
  admins,
  tickets,
  ticket_events,
  activities,
  app_settings
to authenticated, service_role;

grant usage, select on all sequences in schema public to authenticated, service_role;

grant execute on function public.is_admin() to authenticated, service_role;
