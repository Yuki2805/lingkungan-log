-- Phase 2: Private storage buckets and initial category seed

-- Buckets stay strictly private; uploads and signed URLs happen server-side via service role (I5).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('ticket-photos', 'ticket-photos', false, 4194304, array['image/jpeg', 'image/png', 'image/webp']),
  ('activity-photos', 'activity-photos', false, 4194304, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Initial categories from the October 2026 logbook (activity) and 24 Nov 2026 kepling interview (ticket).
insert into categories (kind, name, sort_order, active)
values
  ('activity', 'Pembagian makanan bergizi (MBG)', 10, true),
  ('activity', 'PBB / pajak', 20, true),
  ('activity', 'Pendataan & survei', 30, true),
  ('activity', 'Pendampingan petugas', 40, true),
  ('activity', 'Rapat & apel', 50, true),
  ('activity', 'Gotong royong', 60, true),
  ('activity', 'Posyandu / kader', 70, true),
  ('activity', 'Bantuan & bedah rumah', 80, true),
  ('activity', 'Lainnya', 90, true),
  ('ticket', 'Surat izin usaha', 10, true),
  ('ticket', 'Surat & pengukuran tanah', 20, true),
  ('ticket', 'Pengurusan KTP & KK', 30, true),
  ('ticket', 'Lainnya', 40, true)
on conflict (kind, name) do nothing;
