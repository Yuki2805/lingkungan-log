import Link from 'next/link';
import { Suspense } from 'react';
import { requireAdmin } from '@/lib/auth/admin';
import { getCurrentDateJakarta } from '@/lib/format';
import { createClient } from '@/lib/supabase/server';
import { type ActivityCategory } from '@/lib/validation';
import { ActivityForm } from './ActivityForm';

async function NewActivityFormLoader() {
  await requireAdmin();
  const defaultDate = getCurrentDateJakarta();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('categories')
    .select('id, name, sort_order')
    .eq('kind', 'activity')
    .eq('active', true)
    .order('sort_order', { ascending: true })
    .order('id', { ascending: true });

  if (error || !Array.isArray(data) || data.length === 0) {
    return (
      <div
        role="alert"
        className="space-y-3 rounded-xl border border-red-300 bg-red-50 p-5 text-base text-red-900"
      >
        <p className="font-semibold">
          Daftar kategori kegiatan belum dapat dimuat.
        </p>
        <p>Silakan muat ulang halaman ini atau coba beberapa saat lagi.</p>
      </div>
    );
  }

  return (
    <ActivityForm
      categories={data as ActivityCategory[]}
      defaultDate={defaultDate}
    />
  );
}

export default function NewActivityPage() {
  return (
    <div className="space-y-5">
      <div className="space-y-1.5">
        <Link
          href="/admin/kegiatan"
          className="inline-flex min-h-[44px] items-center text-base font-medium text-emerald-800 underline underline-offset-4 hover:text-emerald-950"
        >
          ← Kembali ke Catatan Kegiatan
        </Link>
        <h1 className="text-xl font-bold text-slate-900">
          Catat Kegiatan Baru
        </h1>
        <p className="text-base text-slate-700">
          Simpan kegiatan harian Kepala Lingkungan untuk arsip buku kegiatan
          bulanan.
        </p>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <Suspense
          fallback={
            <p className="py-4 text-base text-slate-600">
              Memuat formulir catatan kegiatan...
            </p>
          }
        >
          <NewActivityFormLoader />
        </Suspense>
      </section>
    </div>
  );
}
