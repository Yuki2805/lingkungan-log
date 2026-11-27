import Link from 'next/link';
import { requireAdmin } from '@/lib/auth/admin';
import {
  formatDateTimeWIB,
  getTicketSourceBadgeClass,
  getTicketSourceLabel,
  getTicketStatusBadgeClass,
  getTicketStatusLabel,
} from '@/lib/format';
import { createClient } from '@/lib/supabase/server';

type LatestTicketRow = {
  id: string;
  code: string;
  status: string;
  source: string;
  created_at: string;
  categories: { name: string } | { name: string }[] | null;
};

function getCategoryName(
  categories: LatestTicketRow['categories'],
): string {
  if (!categories) {
    return 'Lainnya';
  }
  if (Array.isArray(categories)) {
    return categories[0]?.name ?? 'Lainnya';
  }
  return categories.name;
}

export default async function AdminDashboardPage() {
  const admin = await requireAdmin();
  const supabase = await createClient();

  const [receivedRes, inProgressRes, doneRes, latestTicketsRes] =
    await Promise.all([
      supabase
        .from('tickets')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'received'),
      supabase
        .from('tickets')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'in_progress'),
      supabase
        .from('tickets')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'done'),
      supabase
        .from('tickets')
        .select('id, code, status, source, created_at, categories(name)')
        .order('created_at', { ascending: false })
        .limit(5),
    ]);

  const countError =
    receivedRes.error || inProgressRes.error || doneRes.error;
  const latestTickets = (latestTicketsRes.data ?? []) as LatestTicketRow[];

  return (
    <div className="space-y-6">
      <section className="space-y-2 rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <h1 className="text-xl font-bold text-slate-900">
          Dasbor Kepala Lingkungan
        </h1>
        <p className="text-base text-slate-700">
          Selamat datang,{' '}
          <span className="font-semibold text-slate-900">
            {admin.displayName}
          </span>
          . Kelola laporan warga dan pantau status penanganannya di sini.
        </p>
      </section>

      <section
        aria-label="Ringkasan status tiket"
        className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-slate-900">
            Ringkasan Tiket Warga
          </h2>
          <Link
            href="/admin/tiket"
            className="inline-flex min-h-[44px] items-center text-base font-semibold text-emerald-800 underline underline-offset-4 hover:text-emerald-950"
          >
            Kelola semua tiket
          </Link>
        </div>

        {countError ? (
          <p role="alert" className="text-base text-red-800">
            Ringkasan jumlah tiket belum dapat dimuat.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Link
              href="/admin/tiket?status=received"
              className="flex min-h-[48px] items-center justify-between rounded-xl border border-amber-300 bg-amber-50 p-4 hover:bg-amber-100"
            >
              <span className="text-base font-semibold text-amber-950">
                Diterima
              </span>
              <span className="text-2xl font-bold text-amber-950">
                {receivedRes.count ?? 0}
              </span>
            </Link>

            <Link
              href="/admin/tiket?status=in_progress"
              className="flex min-h-[48px] items-center justify-between rounded-xl border border-sky-300 bg-sky-50 p-4 hover:bg-sky-100"
            >
              <span className="text-base font-semibold text-sky-950">
                Diproses
              </span>
              <span className="text-2xl font-bold text-sky-950">
                {inProgressRes.count ?? 0}
              </span>
            </Link>

            <Link
              href="/admin/tiket?status=done"
              className="flex min-h-[48px] items-center justify-between rounded-xl border border-emerald-300 bg-emerald-50 p-4 hover:bg-emerald-100"
            >
              <span className="text-base font-semibold text-emerald-950">
                Selesai
              </span>
              <span className="text-2xl font-bold text-emerald-950">
                {doneRes.count ?? 0}
              </span>
            </Link>
          </div>
        )}

        <div className="flex flex-col gap-3 pt-1">
          <Link
            href="/admin/tiket"
            className="flex min-h-[48px] w-full items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-3 text-base font-semibold text-slate-900 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-800"
          >
            Buka Daftar Tiket
          </Link>
          <Link
            href="/admin/tiket/baru"
            className="flex min-h-[48px] w-full items-center justify-center rounded-xl bg-emerald-700 px-4 py-3 text-base font-semibold text-white hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
          >
            Input Tiket atas Nama Warga
          </Link>
        </div>
      </section>

      <section
        aria-label="Tiket terbaru"
        className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
      >
        <h2 className="text-lg font-bold text-slate-900">Tiket Terbaru</h2>

        {latestTicketsRes.error ? (
          <p role="alert" className="text-base text-red-800">
            Daftar tiket terbaru belum dapat dimuat.
          </p>
        ) : latestTickets.length === 0 ? (
          <p className="text-base text-slate-600">
            Belum ada tiket yang masuk.
          </p>
        ) : (
          <ul className="space-y-3">
            {latestTickets.map((ticket) => (
              <li
                key={ticket.id}
                className="rounded-xl border border-slate-200 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Link
                    href={`/admin/tiket/${ticket.id}`}
                    className="font-mono text-lg font-bold text-emerald-900 underline underline-offset-4 hover:text-emerald-950"
                  >
                    {ticket.code}
                  </Link>
                  <div className="flex flex-wrap gap-1.5">
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-sm font-semibold ${getTicketStatusBadgeClass(ticket.status)}`}
                    >
                      {getTicketStatusLabel(ticket.status)}
                    </span>
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-sm font-medium ${getTicketSourceBadgeClass(ticket.source)}`}
                    >
                      {getTicketSourceLabel(ticket.source)}
                    </span>
                  </div>
                </div>
                <p className="mt-1.5 text-base font-medium text-slate-900">
                  {getCategoryName(ticket.categories)}
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  {formatDateTimeWIB(ticket.created_at)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section
        aria-label="Fitur tahap berikutnya"
        className="space-y-2 rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
      >
        <h2 className="text-lg font-semibold text-slate-900">
          Tahap Pengembangan Berikutnya
        </h2>
        <p className="text-base text-slate-700">
          Buku catatan kegiatan bulanan akan tersedia di Fase 7.
        </p>
      </section>
    </div>
  );
}
