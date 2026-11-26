import Link from 'next/link';
import { Suspense } from 'react';
import { requireAdmin } from '@/lib/auth/admin';
import { logoutAction } from '../actions';

async function AdminProtectedShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await requireAdmin();

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-2xl flex-col px-4 py-6">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <Link
            href="/admin"
            className="text-lg font-bold tracking-tight text-slate-900"
          >
            Admin LingkunganLog
          </Link>
          <p className="text-sm text-slate-700">
            Masuk sebagai <span className="font-medium">{admin.displayName}</span>
          </p>
        </div>

        <form action={logoutAction}>
          <button
            type="submit"
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2 text-base font-semibold text-slate-900 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-800"
          >
            Keluar
          </button>
        </form>
      </header>

      <main className="flex-1">{children}</main>
    </div>
  );
}

export default function AdminProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex min-h-screen w-full max-w-2xl items-center justify-center px-4 py-8">
          <p className="text-base text-slate-700">Memuat halaman admin...</p>
        </div>
      }
    >
      <AdminProtectedShell>{children}</AdminProtectedShell>
    </Suspense>
  );
}
