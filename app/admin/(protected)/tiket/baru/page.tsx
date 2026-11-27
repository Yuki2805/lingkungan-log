import Link from 'next/link';
import { Suspense } from 'react';
import { requireAdmin } from '@/lib/auth/admin';
import { createClient } from '@/lib/supabase/server';
import { type TicketCategory } from '@/lib/validation';
import { AssistedTicketForm } from './AssistedTicketForm';

async function AssistedTicketFormLoader() {
  await requireAdmin();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('categories')
    .select('id, name, sort_order')
    .eq('kind', 'ticket')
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
          Daftar kategori tiket belum dapat dimuat.
        </p>
        <p>Silakan muat ulang halaman ini atau coba beberapa saat lagi.</p>
      </div>
    );
  }

  return <AssistedTicketForm categories={data as TicketCategory[]} />;
}

export default function NewAssistedTicketPage() {
  return (
    <div className="space-y-5">
      <div className="space-y-1.5">
        <Link
          href="/admin/tiket"
          className="inline-flex min-h-[44px] items-center text-base font-medium text-emerald-800 underline underline-offset-4 hover:text-emerald-950"
        >
          ← Kembali ke Daftar Tiket
        </Link>
        <h1 className="text-xl font-bold text-slate-900">
          Input Tiket atas Nama Warga
        </h1>
        <p className="text-base text-slate-700">
          Gunakan formulir ini bila warga melapor lewat telepon WhatsApp atau
          datang langsung. Tiket akan tersimpan sebagai input pengurus.
        </p>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <Suspense
          fallback={
            <p className="py-4 text-base text-slate-600">
              Memuat formulir tiket...
            </p>
          }
        >
          <AssistedTicketFormLoader />
        </Suspense>
      </section>
    </div>
  );
}
