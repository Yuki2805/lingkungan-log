import Link from 'next/link';
import { connection } from 'next/server';
import { Suspense } from 'react';
import { z } from 'zod';
import {
  formatDateTimeWIB,
  getTicketStatusBadgeClass,
  getTicketStatusLabel,
} from '@/lib/format';
import { createClient } from '@/lib/supabase/server';
import { isValidTicketCode, normalizeTicketCode } from '@/lib/validation';
import { NewTicketBanner } from './NewTicketBanner';

const publicTicketEventSchema = z.object({
  to_status: z.enum(['received', 'in_progress', 'done']),
  created_at: z.string(),
});

// Strict allowlist matching get_ticket_public RPC output and invariant I3.
const publicTicketSchema = z.object({
  code: z.string(),
  category: z.string(),
  status: z.enum(['received', 'in_progress', 'done']),
  created_at: z.string(),
  updated_at: z.string(),
  resolved_at: z.string().nullable(),
  events: z.array(publicTicketEventSchema),
});

function TicketNotFoundCard() {
  return (
    <section
      aria-live="polite"
      className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
    >
      <div className="space-y-2">
        <h2 className="text-xl font-bold text-slate-900">
          Kode tidak ditemukan
        </h2>
        <p className="text-base text-slate-700">
          Pastikan kode tiket yang Anda masukkan sudah benar (contoh:
          LK-2A7K9P).
        </p>
      </div>

      <Link
        href="/status"
        className="flex min-h-[48px] w-full items-center justify-center rounded-xl bg-emerald-700 px-4 py-3 text-base font-semibold text-white hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
      >
        Cari Kode Lain
      </Link>
    </section>
  );
}

async function TicketStatusLoader({
  params,
  searchParams,
}: {
  params: Promise<{ code: string }>;
  searchParams: Promise<{ baru?: string | string[] }>;
}) {
  // Opt out of Next.js 16 cacheComponents prerendering before reading dynamic route/RPC data.
  await connection();

  const { code: rawCode } = await params;
  const resolvedSearchParams = await searchParams;

  let decodedCode = rawCode;
  try {
    decodedCode = decodeURIComponent(rawCode);
  } catch {
    decodedCode = rawCode;
  }

  const normalizedCode = normalizeTicketCode(decodedCode);
  if (!isValidTicketCode(normalizedCode)) {
    return <TicketNotFoundCard />;
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc('get_ticket_public', {
    p_code: normalizedCode,
  });

  if (error) {
    return (
      <section
        role="alert"
        className="space-y-4 rounded-xl border border-red-300 bg-red-50 p-5 text-base text-red-900"
      >
        <div className="space-y-1.5">
          <h2 className="text-lg font-bold">
            Status laporan belum dapat dimuat
          </h2>
          <p>Silakan muat ulang halaman ini atau coba beberapa saat lagi.</p>
        </div>
        <Link
          href="/status"
          className="flex min-h-[48px] w-full items-center justify-center rounded-xl border border-red-400 bg-white px-4 py-3 text-base font-semibold text-red-950 hover:bg-red-100"
        >
          Kembali ke Cek Status
        </Link>
      </section>
    );
  }

  if (data === null) {
    return <TicketNotFoundCard />;
  }

  const parsed = publicTicketSchema.safeParse(data);
  if (!parsed.success) {
    return <TicketNotFoundCard />;
  }

  const ticket = parsed.data;
  const baruParam = Array.isArray(resolvedSearchParams.baru)
    ? resolvedSearchParams.baru[0]
    : resolvedSearchParams.baru;
  const isNewlySubmitted = baruParam === '1';

  return (
    <div className="space-y-5">
      {isNewlySubmitted ? <NewTicketBanner code={ticket.code} /> : null}

      <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4">
          <div>
            <p className="text-sm font-medium text-slate-600">Kode Tiket</p>
            <p className="font-mono text-2xl font-bold tracking-wider text-slate-900">
              {ticket.code}
            </p>
          </div>
          <span
            className={`inline-flex items-center rounded-full border px-3 py-1 text-sm font-semibold ${getTicketStatusBadgeClass(ticket.status)}`}
          >
            {getTicketStatusLabel(ticket.status)}
          </span>
        </div>

        <dl className="space-y-3 text-base">
          <div>
            <dt className="text-sm font-medium text-slate-600">Kategori</dt>
            <dd className="font-semibold text-slate-900">{ticket.category}</dd>
          </div>
          <div>
            <dt className="text-sm font-medium text-slate-600">Dibuat pada</dt>
            <dd className="text-slate-900">
              {formatDateTimeWIB(ticket.created_at)}
            </dd>
          </div>
          <div>
            <dt className="text-sm font-medium text-slate-600">
              Terakhir diperbarui
            </dt>
            <dd className="text-slate-900">
              {formatDateTimeWIB(ticket.updated_at)}
            </dd>
          </div>
          {ticket.resolved_at ? (
            <div>
              <dt className="text-sm font-medium text-slate-600">
                Selesai pada
              </dt>
              <dd className="text-slate-900">
                {formatDateTimeWIB(ticket.resolved_at)}
              </dd>
            </div>
          ) : null}
        </dl>
      </section>

      <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <h2 className="text-lg font-bold text-slate-900">Linimasa Status</h2>

        {ticket.events.length === 0 ? (
          <p className="text-base text-slate-600">
            Belum ada catatan perubahan status.
          </p>
        ) : (
          <ol className="space-y-3">
            {ticket.events.map((event, index) => (
              <li
                key={`${event.to_status}-${event.created_at}-${index}`}
                className="flex items-start gap-3 border-l-2 border-emerald-200 pl-3.5"
              >
                <div className="space-y-1">
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-sm font-semibold ${getTicketStatusBadgeClass(event.to_status)}`}
                  >
                    {getTicketStatusLabel(event.to_status)}
                  </span>
                  <p className="text-sm text-slate-700">
                    {formatDateTimeWIB(event.created_at)}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>

      <div className="flex flex-col gap-3">
        <Link
          href="/status"
          className="flex min-h-[48px] w-full items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-3 text-base font-semibold text-slate-900 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-800"
        >
          Cek Kode Lain
        </Link>
        <Link
          href="/lapor"
          className="flex min-h-[48px] w-full items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-3 text-base font-semibold text-slate-900 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-800"
        >
          Buat Laporan Baru
        </Link>
      </div>
    </div>
  );
}

export default function TicketStatusDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ code: string }>;
  searchParams: Promise<{ baru?: string | string[] }>;
}) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-between px-4 py-8">
      <div className="space-y-6">
        <header className="space-y-2 border-b border-slate-200 pb-5">
          <p className="text-sm font-medium text-emerald-700">
            Lingkungan 3 • Perumnas Kerasaan
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Status Laporan Warga
          </h1>
          <p className="text-base text-slate-700">
            Informasi publik hanya menampilkan kode tiket, kategori, status,
            dan waktu pembaruan.
          </p>
        </header>

        <Suspense
          fallback={
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
              <p className="text-base text-slate-600">
                Memeriksa status laporan...
              </p>
            </div>
          }
        >
          <TicketStatusLoader params={params} searchParams={searchParams} />
        </Suspense>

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
