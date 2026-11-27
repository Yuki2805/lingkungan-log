import Link from 'next/link';
import { Suspense } from 'react';
import { requireAdmin } from '@/lib/auth/admin';
import {
  buildWhatsAppUrl,
  formatDateTimeWIB,
  getTicketSourceBadgeClass,
  getTicketSourceLabel,
  getTicketStatusBadgeClass,
  getTicketStatusLabel,
  isTicketStatus,
  type TicketStatus,
} from '@/lib/format';
import { createTicketPhotoSignedUrl } from '@/lib/storage/ticket-photo';
import { createClient } from '@/lib/supabase/server';
import { ticketIdSchema } from '@/lib/validation';
import { TicketCodeShareCard } from './TicketCodeShareCard';
import { TicketStatusForm } from './TicketStatusForm';

type TicketDetailRow = {
  id: string;
  code: string;
  description: string;
  location_hint: string | null;
  reporter_name: string | null;
  reporter_phone: string | null;
  photo_path: string | null;
  status: string;
  source: string;
  is_demo: boolean;
  created_at: string;
  updated_at: string;
  resolved_at: string | null;
  categories: { name: string } | { name: string }[] | null;
};

type TicketEventRow = {
  id: string;
  from_status: string | null;
  to_status: string;
  note: string | null;
  created_at: string;
};

function getCategoryName(categories: TicketDetailRow['categories']): string {
  if (!categories) {
    return 'Lainnya';
  }
  if (Array.isArray(categories)) {
    return categories[0]?.name ?? 'Lainnya';
  }
  return categories.name;
}

function TicketNotFoundCard() {
  return (
    <section
      aria-live="polite"
      className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
    >
      <div className="space-y-1.5">
        <h1 className="text-xl font-bold text-slate-900">
          Tiket tidak ditemukan
        </h1>
        <p className="text-base text-slate-700">
          Pastikan tautan tiket yang Anda buka benar atau pilih tiket dari
          daftar tiket.
        </p>
      </div>

      <Link
        href="/admin/tiket"
        className="flex min-h-[48px] w-full items-center justify-center rounded-xl bg-emerald-700 px-4 py-3 text-base font-semibold text-white hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
      >
        Kembali ke Daftar Tiket
      </Link>
    </section>
  );
}

async function TicketDetailLoader({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ baru?: string | string[] }>;
}) {
  await requireAdmin();

  const { id } = await params;
  const resolvedSearchParams = await searchParams;

  const idParsed = ticketIdSchema.safeParse(id);
  if (!idParsed.success) {
    return <TicketNotFoundCard />;
  }

  const supabase = await createClient();

  const { data: ticketData, error: ticketError } = await supabase
    .from('tickets')
    .select(
      'id, code, description, location_hint, reporter_name, reporter_phone, photo_path, status, source, is_demo, created_at, updated_at, resolved_at, categories(name)',
    )
    .eq('id', idParsed.data)
    .maybeSingle();

  if (ticketError) {
    return (
      <section
        role="alert"
        className="space-y-4 rounded-xl border border-red-300 bg-red-50 p-5 text-base text-red-900"
      >
        <p className="font-semibold">Detail tiket belum dapat dimuat.</p>
        <Link
          href="/admin/tiket"
          className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-red-400 bg-white px-4 py-2 font-semibold text-red-950 hover:bg-red-100"
        >
          Kembali ke Daftar Tiket
        </Link>
      </section>
    );
  }

  if (!ticketData) {
    return <TicketNotFoundCard />;
  }

  const ticket = ticketData as TicketDetailRow;

  const { data: eventsData, error: eventsError } = await supabase
    .from('ticket_events')
    .select('id, from_status, to_status, note, created_at')
    .eq('ticket_id', ticket.id)
    .order('created_at', { ascending: true });

  const events = (eventsData ?? []) as TicketEventRow[];

  const signedPhotoUrl = ticket.photo_path
    ? await createTicketPhotoSignedUrl(ticket.photo_path)
    : null;

  const baruParam = Array.isArray(resolvedSearchParams.baru)
    ? resolvedSearchParams.baru[0]
    : resolvedSearchParams.baru;
  const isNewlyCreated = baruParam === '1';

  const currentStatus: TicketStatus = isTicketStatus(ticket.status)
    ? ticket.status
    : 'received';

  const whatsappContactUrl = buildWhatsAppUrl(
    ticket.reporter_phone,
    `Halo${ticket.reporter_name ? ` ${ticket.reporter_name}` : ''}, menindaklanjuti laporan LingkunganLog kode ${ticket.code}.`,
  );

  return (
    <div className="space-y-5">
      <div>
        <Link
          href="/admin/tiket"
          className="inline-flex min-h-[44px] items-center text-base font-medium text-emerald-800 underline underline-offset-4 hover:text-emerald-950"
        >
          ← Kembali ke Daftar Tiket
        </Link>
      </div>

      {isNewlyCreated ? (
        <TicketCodeShareCard
          code={ticket.code}
          reporterPhone={ticket.reporter_phone}
        />
      ) : null}

      <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4">
          <div>
            <p className="text-sm font-medium text-slate-600">Kode Tiket</p>
            <h1 className="font-mono text-2xl font-bold tracking-wider text-slate-900">
              {ticket.code}
            </h1>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <span
              className={`inline-flex items-center rounded-full border px-3 py-1 text-sm font-semibold ${getTicketStatusBadgeClass(ticket.status)}`}
            >
              {getTicketStatusLabel(ticket.status)}
            </span>
            <span
              className={`inline-flex items-center rounded-full border px-3 py-1 text-sm font-medium ${getTicketSourceBadgeClass(ticket.source)}`}
            >
              {getTicketSourceLabel(ticket.source)}
            </span>
            {ticket.is_demo ? (
              <span className="inline-flex items-center rounded-full border border-slate-300 bg-slate-100 px-3 py-1 text-sm font-medium text-slate-700">
                Simulasi
              </span>
            ) : null}
          </div>
        </div>

        <dl className="space-y-4 text-base">
          <div>
            <dt className="text-sm font-medium text-slate-600">Kategori</dt>
            <dd className="font-semibold text-slate-900">
              {getCategoryName(ticket.categories)}
            </dd>
          </div>

          <div>
            <dt className="text-sm font-medium text-slate-600">Deskripsi</dt>
            <dd className="whitespace-pre-line text-slate-900">
              {ticket.description}
            </dd>
          </div>

          <div>
            <dt className="text-sm font-medium text-slate-600">
              Patokan Lokasi
            </dt>
            <dd className="text-slate-900">
              {ticket.location_hint ?? 'Tidak diisi'}
            </dd>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-sm font-medium text-slate-600">
                Nama Pelapor
              </dt>
              <dd className="text-slate-900">
                {ticket.reporter_name ?? 'Anonim (tidak diisi)'}
              </dd>
            </div>

            <div>
              <dt className="text-sm font-medium text-slate-600">
                Nomor HP / WhatsApp
              </dt>
              <dd className="space-y-2 text-slate-900">
                <p>{ticket.reporter_phone ?? 'Tidak diisi'}</p>
                {whatsappContactUrl ? (
                  <a
                    href={whatsappContactUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-emerald-700 bg-emerald-50 px-4 py-2 text-base font-semibold text-emerald-950 hover:bg-emerald-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
                  >
                    Hubungi via WhatsApp
                  </a>
                ) : null}
              </dd>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 border-t border-slate-100 pt-3 sm:grid-cols-2">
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
          </div>
        </dl>

        <div className="border-t border-slate-100 pt-3">
          <Link
            href={`/status/${encodeURIComponent(ticket.code)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center text-base font-medium text-emerald-800 underline underline-offset-4 hover:text-emerald-950"
          >
            Lihat halaman status publik ↗
          </Link>
        </div>
      </section>

      {ticket.photo_path ? (
        <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 className="text-lg font-bold text-slate-900">Foto Pendukung</h2>
          {signedPhotoUrl ? (
            <div className="space-y-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={signedPhotoUrl}
                alt={`Foto pendukung tiket ${ticket.code}`}
                className="max-h-96 w-full rounded-xl border border-slate-200 bg-slate-50 object-contain"
              />
              <p className="text-sm text-slate-600">
                Foto dimuat lewat tautan privat sementara (berlaku 5 menit).
              </p>
            </div>
          ) : (
            <p role="alert" className="text-base text-red-800">
              Foto tidak dapat dimuat saat ini. Silakan muat ulang halaman.
            </p>
          )}
        </section>
      ) : null}

      <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <h2 className="text-lg font-bold text-slate-900">
          Perbarui Status Penanganan
        </h2>
        <TicketStatusForm
          ticketId={ticket.id}
          currentStatus={currentStatus}
        />
      </section>

      <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <h2 className="text-lg font-bold text-slate-900">
          Riwayat Status &amp; Catatan Internal
        </h2>

        {eventsError ? (
          <p role="alert" className="text-base text-red-800">
            Riwayat perubahan status belum dapat dimuat.
          </p>
        ) : events.length === 0 ? (
          <p className="text-base text-slate-600">
            Belum ada catatan riwayat status.
          </p>
        ) : (
          <ol className="space-y-4">
            {events.map((event) => (
              <li
                key={event.id}
                className="space-y-1.5 border-l-2 border-emerald-300 pl-3.5"
              >
                <div className="flex flex-wrap items-center gap-2">
                  {event.from_status ? (
                    <>
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-sm font-medium ${getTicketStatusBadgeClass(event.from_status)}`}
                      >
                        {getTicketStatusLabel(event.from_status)}
                      </span>
                      <span className="text-sm font-semibold text-slate-500">
                        →
                      </span>
                    </>
                  ) : null}
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-sm font-semibold ${getTicketStatusBadgeClass(event.to_status)}`}
                  >
                    {getTicketStatusLabel(event.to_status)}
                  </span>
                </div>

                <p className="text-sm text-slate-600">
                  {formatDateTimeWIB(event.created_at)}
                </p>

                {event.note ? (
                  <p className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-base text-slate-900">
                    <span className="font-semibold">Catatan internal: </span>
                    {event.note}
                  </p>
                ) : null}
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}

export default function AdminTicketDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ baru?: string | string[] }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <p className="text-base text-slate-600">Memuat detail tiket...</p>
        </div>
      }
    >
      <TicketDetailLoader params={params} searchParams={searchParams} />
    </Suspense>
  );
}
