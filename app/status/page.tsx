import Link from 'next/link';
import { StatusLookupForm } from './StatusLookupForm';

export default function StatusLookupPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-between px-4 py-8">
      <div className="space-y-6">
        <header className="space-y-2 border-b border-slate-200 pb-5">
          <p className="text-sm font-medium text-emerald-700">
            Lingkungan 3 • Perumnas Kerasaan
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Cek Status Laporan
          </h1>
          <p className="text-base text-slate-700">
            Pantau perkembangan laporan atau permohonan surat Anda tanpa perlu
            masuk akun.
          </p>
        </header>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <StatusLookupForm />
        </section>

        <div className="flex flex-col gap-2">
          <Link
            href="/lapor"
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-base font-semibold text-slate-900 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-800"
          >
            Buat Laporan Baru
          </Link>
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
