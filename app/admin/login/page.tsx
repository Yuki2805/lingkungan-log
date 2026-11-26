import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { getAdminSession } from '@/lib/auth/admin';
import { LoginForm } from './LoginForm';

async function LoginGate() {
  const admin = await getAdminSession();
  if (admin) {
    redirect('/admin');
  }

  return <LoginForm />;
}

export default function AdminLoginPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-between px-4 py-8">
      <div className="space-y-6">
        <header className="space-y-2 border-b border-slate-200 pb-5">
          <p className="text-sm font-medium text-emerald-700">
            Lingkungan 3 • Perumnas Kerasaan
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Masuk Admin
          </h1>
          <p className="text-base text-slate-700">
            Khusus Kepala Lingkungan untuk mencatat kegiatan dan mengelola
            laporan warga.
          </p>
        </header>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <Suspense
            fallback={
              <p className="py-4 text-base text-slate-600">
                Memeriksa sesi masuk...
              </p>
            }
          >
            <LoginGate />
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
        Warga tidak perlu masuk untuk melapor atau mengecek status tiket.
      </footer>
    </main>
  );
}
