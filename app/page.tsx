import Link from 'next/link';

export default function HomePage() {
  const appName = process.env.NEXT_PUBLIC_APP_NAME || 'LingkunganLog';

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-between px-4 py-8">
      <div className="space-y-6">
        <header className="space-y-2 border-b border-slate-200 pb-5">
          <p className="text-sm font-medium text-emerald-700">
            Lingkungan 3 • Perumnas Kerasaan
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {appName}
          </h1>
          <p className="text-base text-slate-700">
            Layanan laporan warga dan catatan kegiatan Kepala Lingkungan tanpa
            perlu membuat akun.
          </p>
        </header>

        <section
          aria-label="Cara menggunakan layanan"
          className="space-y-2 rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
        >
          <h2 className="text-lg font-semibold text-slate-900">
            Layanan Warga
          </h2>
          <p className="text-base text-slate-700">
            Kirim laporan atau permohonan surat dengan mudah, lalu simpan kode
            tiket Anda untuk memantau perkembangannya.
          </p>
        </section>

        <nav aria-label="Menu utama" className="flex flex-col gap-3">
          <Link
            href="/lapor"
            className="flex min-h-[48px] items-center justify-center rounded-xl bg-emerald-700 px-4 py-3 text-center text-base font-semibold text-white hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
          >
            Buat Laporan
          </Link>
          <Link
            href="/status"
            className="flex min-h-[48px] items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-3 text-center text-base font-semibold text-slate-900 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-800"
          >
            Cek Status
          </Link>
        </nav>
      </div>

      <footer className="mt-10 border-t border-slate-200 pt-4 text-sm text-slate-600">
        Dikelola untuk Kepala Lingkungan 3, Kel. Kerasaan 1, Kec. Pematang
        Bandar.
      </footer>
    </main>
  );
}
