import { requireAdmin } from '@/lib/auth/admin';

export default async function AdminDashboardPage() {
  const admin = await requireAdmin();

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-2">
        <h1 className="text-xl font-bold text-slate-900">
          Dasbor Kepala Lingkungan
        </h1>
        <p className="text-base text-slate-700">
          Selamat datang,{' '}
          <span className="font-semibold text-slate-900">
            {admin.displayName}
          </span>
          . Sesi admin Anda aktif.
        </p>
      </section>

      <section
        aria-label="Fitur mendatang"
        className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-3"
      >
        <h2 className="text-lg font-semibold text-slate-900">
          Tahap Pengembangan
        </h2>
        <ul className="list-disc space-y-2 pl-5 text-base text-slate-700">
          <li>
            Daftar &amp; pengelolaan tiket warga (segera hadir di Fase 6).
          </li>
          <li>
            Buku catatan kegiatan bulanan (segera hadir di Fase 7).
          </li>
        </ul>
      </section>
    </div>
  );
}
