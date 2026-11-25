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
            Layanan catatan kegiatan kepala lingkungan dan laporan warga tanpa
            perlu membuat akun.
          </p>
        </header>

        <section
          aria-label="Status pengembangan"
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-3"
        >
          <h2 className="text-lg font-semibold text-slate-900">
            Tahap Awal (Fase 1)
          </h2>
          <p className="text-base text-slate-700">
            Halaman utama ini adalah kerangka awal aplikasi. Fitur laporan warga
            dan cek status tiket sedang disiapkan pada tahap berikutnya.
          </p>
        </section>

        <nav aria-label="Menu utama" className="flex flex-col gap-3">
          <div className="flex min-h-[48px] items-center justify-center rounded-xl bg-slate-200 px-4 py-3 text-center text-base font-semibold text-slate-600">
            Buat Laporan (Segera Hadir)
          </div>
          <div className="flex min-h-[48px] items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-3 text-center text-base font-semibold text-slate-600">
            Cek Status Tiket (Segera Hadir)
          </div>
        </nav>
      </div>

      <footer className="mt-10 border-t border-slate-200 pt-4 text-sm text-slate-600">
        Dikelola untuk Kepala Lingkungan 3, Kel. Kerasaan 1, Kec. Pematang
        Bandar.
      </footer>
    </main>
  );
}
