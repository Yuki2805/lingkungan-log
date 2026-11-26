import Link from 'next/link';
import { connection } from 'next/server';
import { Suspense } from 'react';
import { createClient } from '@/lib/supabase/server';
import { type TicketCategory } from '@/lib/validation';
import { ReportForm } from './ReportForm';

async function ReportFormLoader() {
  // Opt out of Next.js 16 cacheComponents prerendering before reading request-bound Supabase data.
  await connection();
  const supabase = await createClient();

  const { data, error } = await supabase.rpc('list_ticket_categories');

  if (error || !Array.isArray(data) || data.length === 0) {
    return (
      <div
        role="alert"
        className="space-y-3 rounded-xl border border-red-300 bg-red-50 p-5 text-base text-red-900"
      >
        <p className="font-semibold">
          Daftar kategori laporan belum dapat dimuat.
        </p>
        <p>Silakan muat ulang halaman ini atau coba beberapa saat lagi.</p>
      </div>
    );
  }

  const categories = data as TicketCategory[];
  return <ReportForm categories={categories} />;
}

export default function LaporPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-between px-4 py-8">
      <div className="space-y-6">
        <header className="space-y-2 border-b border-slate-200 pb-5">
          <p className="text-sm font-medium text-emerald-700">
            Lingkungan 3 • Perumnas Kerasaan
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Buat Laporan Warga
          </h1>
          <p className="text-base text-slate-700">
            Sampaikan keperluan atau laporan Anda tanpa perlu membuat akun.
            Setelah terkirim, Anda akan mendapat kode tiket untuk cek status.
          </p>
        </header>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <Suspense
            fallback={
              <p className="py-4 text-base text-slate-600">
                Memuat formulir laporan...
              </p>
            }
          >
            <ReportFormLoader />
          </Suspense>
        </section>

        <div>
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center text-base font-medium text-emerald-800 underline underline-offset-4 hover:text-emerald-950"
          >
            Kembali ke beranda
          </Link>
        </div>
      </div>

      <footer className="mt-10 border-t border-slate-200 pt-4 text-sm text-slate-600">
        Dikelola untuk Kepala Lingkungan 3, Kel. Kerasaan 1, Kec. Pematang
        Bandar.
      </footer>
    </main>
  );
}
