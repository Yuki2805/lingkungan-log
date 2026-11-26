-- Phase 2: Synthetic demo seed data (is_demo = true)
-- Contains NO real resident names, phone numbers, or addresses (I10).
-- Safe to re-run: uses deterministic UUIDs and ON CONFLICT DO NOTHING.

-- 1. Synthetic tickets (12 rows across received, in_progress, done; self and assisted sources)
insert into tickets (
  id, code, category_id, description, location_hint,
  reporter_name, reporter_phone, photo_path,
  status, source, is_demo, created_at, updated_at, resolved_at
)
values
  (
    '00000000-0000-4000-8000-000000000101',
    'LK-2A7K9P',
    (select id from categories where kind = 'ticket' and name = 'Surat izin usaha'),
    'Permohonan surat pengantar izin usaha warung sembako rumahan (data simulasi).',
    'Blok Contoh A No. 3',
    'Warga Contoh 1',
    '080000000001',
    null,
    'done',
    'self',
    true,
    '2026-11-03 09:10:00+07',
    '2026-11-04 14:30:00+07',
    '2026-11-04 14:30:00+07'
  ),
  (
    '00000000-0000-4000-8000-000000000102',
    'LK-3B8M4R',
    (select id from categories where kind = 'ticket' and name = 'Pengurusan KTP & KK'),
    'Butuh surat pengantar dari kelurahan ke kecamatan untuk pembaruan KK (data simulasi).',
    'Gang Simulasi No. 7',
    'Warga Contoh 2',
    null,
    null,
    'done',
    'assisted',
    true,
    '2026-11-05 10:20:00+07',
    '2026-11-06 11:45:00+07',
    '2026-11-06 11:45:00+07'
  ),
  (
    '00000000-0000-4000-8000-000000000103',
    'LK-5C9N6T',
    (select id from categories where kind = 'ticket' and name = 'Surat & pengukuran tanah'),
    'Permintaan penjadwalan pengecekan batas kavling dan pengantar surat tanah (data simulasi).',
    'Blok Contoh B No. 12',
    'Warga Contoh 3',
    '080000000003',
    null,
    'done',
    'self',
    true,
    '2026-11-07 08:45:00+07',
    '2026-11-10 16:00:00+07',
    '2026-11-10 16:00:00+07'
  ),
  (
    '00000000-0000-4000-8000-000000000104',
    'LK-7D2P8V',
    (select id from categories where kind = 'ticket' and name = 'Lainnya'),
    'Laporan lampu penerangan jalan di sudut gang padam sejak dua malam terakhir (data simulasi).',
    'Simpang Gang Contoh 2',
    null,
    null,
    null,
    'done',
    'self',
    true,
    '2026-11-09 19:05:00+07',
    '2026-11-11 10:15:00+07',
    '2026-11-11 10:15:00+07'
  ),
  (
    '00000000-0000-4000-8000-000000000105',
    'LK-9E4Q3W',
    (select id from categories where kind = 'ticket' and name = 'Surat & pengukuran tanah'),
    'Mohon bantuan pendampingan pengukuran ulang batas belakang pekarangan rumah (data simulasi).',
    'Blok Contoh C No. 5',
    'Warga Contoh 5',
    '080000000005',
    null,
    'in_progress',
    'self',
    true,
    '2026-11-12 09:30:00+07',
    '2026-11-14 13:20:00+07',
    null
  ),
  (
    '00000000-0000-4000-8000-000000000106',
    'LK-4F6R5X',
    (select id from categories where kind = 'ticket' and name = 'Pengurusan KTP & KK'),
    'Pengajuan surat pengantar perekaman KTP baru untuk anggota keluarga (data simulasi).',
    'Gang Simulasi No. 14',
    'Warga Contoh 6',
    null,
    null,
    'in_progress',
    'assisted',
    true,
    '2026-11-14 11:00:00+07',
    '2026-11-15 09:10:00+07',
    null
  ),
  (
    '00000000-0000-4000-8000-000000000107',
    'LK-6G8S7Y',
    (select id from categories where kind = 'ticket' and name = 'Surat izin usaha'),
    'Permohonan surat keterangan usaha bengkel kecil untuk kelengkapan administrasi (data simulasi).',
    'Jalan Contoh Raya No. 8',
    'Warga Contoh 7',
    '080000000007',
    null,
    'in_progress',
    'self',
    true,
    '2026-11-16 14:15:00+07',
    '2026-11-17 10:05:00+07',
    null
  ),
  (
    '00000000-0000-4000-8000-000000000108',
    'LK-8H3T9Z',
    (select id from categories where kind = 'ticket' and name = 'Lainnya'),
    'Drainase depan blok tersumbat sampah daun setelah hujan deras (data simulasi).',
    'Depan Blok Contoh D No. 1',
    null,
    null,
    null,
    'in_progress',
    'self',
    true,
    '2026-11-18 07:50:00+07',
    '2026-11-19 08:30:00+07',
    null
  ),
  (
    '00000000-0000-4000-8000-000000000109',
    'LK-2J5V4A',
    (select id from categories where kind = 'ticket' and name = 'Pengurusan KTP & KK'),
    'Pengurusan surat pengantar pindah datang antar kelurahan (data simulasi).',
    'Blok Contoh E No. 9',
    'Warga Contoh 9',
    '080000000009',
    null,
    'received',
    'self',
    true,
    '2026-11-21 10:40:00+07',
    '2026-11-21 10:40:00+07',
    null
  ),
  (
    '00000000-0000-4000-8000-000000000110',
    'LK-3K7W6B',
    (select id from categories where kind = 'ticket' and name = 'Surat izin usaha'),
    'Pengajuan surat keterangan domisili usaha jahit rumahan (data simulasi).',
    'Gang Simulasi No. 19',
    'Warga Contoh 10',
    null,
    null,
    'received',
    'self',
    true,
    '2026-11-22 15:25:00+07',
    '2026-11-22 15:25:00+07',
    null
  ),
  (
    '00000000-0000-4000-8000-000000000111',
    'LK-5M9X8C',
    (select id from categories where kind = 'ticket' and name = 'Surat & pengukuran tanah'),
    'Konsultasi jadwal pengukuran batas tanah bersama saksi sebelah rumah (data simulasi).',
    'Blok Contoh F No. 2',
    'Warga Contoh 11',
    '080000000011',
    null,
    'received',
    'self',
    true,
    '2026-11-24 09:05:00+07',
    '2026-11-24 09:05:00+07',
    null
  ),
  (
    '00000000-0000-4000-8000-000000000112',
    'LK-7N2Y3D',
    (select id from categories where kind = 'ticket' and name = 'Lainnya'),
    'Permintaan informasi jadwal pembagian paket makanan bergizi bulan berjalan (data simulasi).',
    null,
    'Warga Contoh 12',
    null,
    null,
    'received',
    'self',
    true,
    '2026-11-25 13:50:00+07',
    '2026-11-25 13:50:00+07',
    null
  )
on conflict (code) do nothing;

-- 2. Ticket status timeline events for the 12 synthetic tickets
insert into ticket_events (id, ticket_id, from_status, to_status, note, created_at)
values
  -- LK-2A7K9P (done)
  ('00000000-0000-4000-8000-000000000201', '00000000-0000-4000-8000-000000000101', null, 'received', null, '2026-11-03 09:10:00+07'),
  ('00000000-0000-4000-8000-000000000202', '00000000-0000-4000-8000-000000000101', 'received', 'in_progress', 'Berkas pengantar sedang disiapkan (catatan internal simulasi).', '2026-11-03 13:00:00+07'),
  ('00000000-0000-4000-8000-000000000203', '00000000-0000-4000-8000-000000000101', 'in_progress', 'done', 'Surat pengantar sudah diserahkan kepada pemohon.', '2026-11-04 14:30:00+07'),

  -- LK-3B8M4R (done)
  ('00000000-0000-4000-8000-000000000204', '00000000-0000-4000-8000-000000000102', null, 'received', null, '2026-11-05 10:20:00+07'),
  ('00000000-0000-4000-8000-000000000205', '00000000-0000-4000-8000-000000000102', 'received', 'in_progress', 'Menunggu tanda tangan pengantar di kelurahan.', '2026-11-05 15:10:00+07'),
  ('00000000-0000-4000-8000-000000000206', '00000000-0000-4000-8000-000000000102', 'in_progress', 'done', 'Rujukan ke kantor kecamatan selesai diambil.', '2026-11-06 11:45:00+07'),

  -- LK-5C9N6T (done)
  ('00000000-0000-4000-8000-000000000207', '00000000-0000-4000-8000-000000000103', null, 'received', null, '2026-11-07 08:45:00+07'),
  ('00000000-0000-4000-8000-000000000208', '00000000-0000-4000-8000-000000000103', 'received', 'in_progress', 'Koordinasi jadwal pengecekan lokasi bersama saksi batas.', '2026-11-08 09:30:00+07'),
  ('00000000-0000-4000-8000-000000000209', '00000000-0000-4000-8000-000000000103', 'in_progress', 'done', 'Pengecekan batas selesai dan berkas diteruskan.', '2026-11-10 16:00:00+07'),

  -- LK-7D2P8V (done)
  ('00000000-0000-4000-8000-000000000210', '00000000-0000-4000-8000-000000000104', null, 'received', null, '2026-11-09 19:05:00+07'),
  ('00000000-0000-4000-8000-000000000211', '00000000-0000-4000-8000-000000000104', 'received', 'in_progress', 'Sudah dicek di lokasi dan dilaporkan ke petugas terkait.', '2026-11-10 08:30:00+07'),
  ('00000000-0000-4000-8000-000000000212', '00000000-0000-4000-8000-000000000104', 'in_progress', 'done', 'Lampu jalan kembali menyala.', '2026-11-11 10:15:00+07'),

  -- LK-9E4Q3W (in_progress)
  ('00000000-0000-4000-8000-000000000213', '00000000-0000-4000-8000-000000000105', null, 'received', null, '2026-11-12 09:30:00+07'),
  ('00000000-0000-4000-8000-000000000214', '00000000-0000-4000-8000-000000000105', 'received', 'in_progress', 'Menunggu konfirmasi jadwal dari pemilik kavling bersebelahan.', '2026-11-14 13:20:00+07'),

  -- LK-4F6R5X (in_progress)
  ('00000000-0000-4000-8000-000000000215', '00000000-0000-4000-8000-000000000106', null, 'received', null, '2026-11-14 11:00:00+07'),
  ('00000000-0000-4000-8000-000000000216', '00000000-0000-4000-8000-000000000106', 'received', 'in_progress', 'Pengantar kelurahan sudah diajukan.', '2026-11-15 09:10:00+07'),

  -- LK-6G8S7Y (in_progress)
  ('00000000-0000-4000-8000-000000000217', '00000000-0000-4000-8000-000000000107', null, 'received', null, '2026-11-16 14:15:00+07'),
  ('00000000-0000-4000-8000-000000000218', '00000000-0000-4000-8000-000000000107', 'received', 'in_progress', 'Verifikasi data usaha sedang diproses.', '2026-11-17 10:05:00+07'),

  -- LK-8H3T9Z (in_progress)
  ('00000000-0000-4000-8000-000000000219', '00000000-0000-4000-8000-000000000108', null, 'received', null, '2026-11-18 07:50:00+07'),
  ('00000000-0000-4000-8000-000000000220', '00000000-0000-4000-8000-000000000108', 'received', 'in_progress', 'Dijadwalkan pembersihan saluran pada kegiatan gotong royong.', '2026-11-19 08:30:00+07'),

  -- LK-2J5V4A .. LK-7N2Y3D (received)
  ('00000000-0000-4000-8000-000000000221', '00000000-0000-4000-8000-000000000109', null, 'received', null, '2026-11-21 10:40:00+07'),
  ('00000000-0000-4000-8000-000000000222', '00000000-0000-4000-8000-000000000110', null, 'received', null, '2026-11-22 15:25:00+07'),
  ('00000000-0000-4000-8000-000000000223', '00000000-0000-4000-8000-000000000111', null, 'received', null, '2026-11-24 09:05:00+07'),
  ('00000000-0000-4000-8000-000000000224', '00000000-0000-4000-8000-000000000112', null, 'received', null, '2026-11-25 13:50:00+07')
on conflict (id) do nothing;

-- 3. Synthetic monthly activities (15 rows for November 2026, modeled on logbook categories)
insert into activities (
  id, activity_date, start_time, end_time, category_id, description, photo_path, is_demo
)
values
  (
    '00000000-0000-4000-8000-000000000301',
    '2026-11-02', '08:00', '09:30',
    (select id from categories where kind = 'activity' and name = 'Rapat & apel'),
    'Apel pagi dan koordinasi mingguan perangkat kelurahan (data simulasi).',
    null, true
  ),
  (
    '00000000-0000-4000-8000-000000000302',
    '2026-11-03', '09:00', '11:30',
    (select id from categories where kind = 'activity' and name = 'Pembagian makanan bergizi (MBG)'),
    'Pendampingan pembagian paket makanan bergizi untuk balita dan ibu hamil/menyusui (data simulasi).',
    null, true
  ),
  (
    '00000000-0000-4000-8000-000000000303',
    '2026-11-04', '10:00', '12:00',
    (select id from categories where kind = 'activity' and name = 'PBB / pajak'),
    'Penyaluran dan pencatatan tanda terima SPPT PBB warga lingkungan (data simulasi).',
    null, true
  ),
  (
    '00000000-0000-4000-8000-000000000304',
    '2026-11-06', '08:30', '11:00',
    (select id from categories where kind = 'activity' and name = 'Pembagian makanan bergizi (MBG)'),
    'Distribusi paket makanan bergizi rutin titik pelayanan lingkungan (data simulasi).',
    null, true
  ),
  (
    '00000000-0000-4000-8000-000000000305',
    '2026-11-07', '07:30', '10:00',
    (select id from categories where kind = 'activity' and name = 'Gotong royong'),
    'Kerja bakti pembersihan parit dan bahu jalan lingkungan bersama warga (data simulasi).',
    null, true
  ),
  (
    '00000000-0000-4000-8000-000000000306',
    '2026-11-09', '09:00', '12:00',
    (select id from categories where kind = 'activity' and name = 'Posyandu / kader'),
    'Mendampingi kader kesehatan pada kegiatan posyandu bulanan balita dan lansia (data simulasi).',
    null, true
  ),
  (
    '00000000-0000-4000-8000-000000000307',
    '2026-11-11', '09:30', '12:30',
    (select id from categories where kind = 'activity' and name = 'Pendataan & survei'),
    'Pemutakhiran data kependudukan dan survei rumah tangga calon penerima bantuan (data simulasi).',
    null, true
  ),
  (
    '00000000-0000-4000-8000-000000000308',
    '2026-11-13', '09:00', '11:00',
    (select id from categories where kind = 'activity' and name = 'Pembagian makanan bergizi (MBG)'),
    'Pembagian makanan bergizi rutin kepada keluarga sasaran di lingkungan (data simulasi).',
    null, true
  ),
  (
    '00000000-0000-4000-8000-000000000309',
    '2026-11-14', '10:00', '13:00',
    (select id from categories where kind = 'activity' and name = 'Bantuan & bedah rumah'),
    'Peninjauan kondisi rumah warga dan verifikasi usulan bantuan perbaikan rumah (data simulasi).',
    null, true
  ),
  (
    '00000000-0000-4000-8000-000000000310',
    '2026-11-16', '08:00', '09:15',
    (select id from categories where kind = 'activity' and name = 'Rapat & apel'),
    'Rapat evaluasi kegiatan minggu kedua dan penyampaian agenda kelurahan (data simulasi).',
    null, true
  ),
  (
    '00000000-0000-4000-8000-000000000311',
    '2026-11-18', '10:00', '12:30',
    (select id from categories where kind = 'activity' and name = 'Pendampingan petugas'),
    'Mendampingi petugas kecamatan melakukan peninjauan lapangan di wilayah lingkungan (data simulasi).',
    null, true
  ),
  (
    '00000000-0000-4000-8000-000000000312',
    '2026-11-20', '09:00', '11:15',
    (select id from categories where kind = 'activity' and name = 'Pembagian makanan bergizi (MBG)'),
    'Penyaluran paket makanan bergizi lanjutan bagi balita dan ibu menyusui (data simulasi).',
    null, true
  ),
  (
    '00000000-0000-4000-8000-000000000313',
    '2026-11-21', '13:30', '15:30',
    (select id from categories where kind = 'activity' and name = 'PBB / pajak'),
    'Rekapitulasi setoran PBB dan koordinasi dengan petugas pemungut kelurahan (data simulasi).',
    null, true
  ),
  (
    '00000000-0000-4000-8000-000000000314',
    '2026-11-23', '09:00', '11:30',
    (select id from categories where kind = 'activity' and name = 'Pendataan & survei'),
    'Survei lapangan pembaharuan data sosial ekonomi rumah tangga (data simulasi).',
    null, true
  ),
  (
    '00000000-0000-4000-8000-000000000315',
    '2026-11-25', '10:00', '11:30',
    (select id from categories where kind = 'activity' and name = 'Lainnya'),
    'Pelayanan administrasi pengantar warga dan pengarsipan catatan kegiatan bulanan (data simulasi).',
    null, true
  )
on conflict (id) do nothing;
