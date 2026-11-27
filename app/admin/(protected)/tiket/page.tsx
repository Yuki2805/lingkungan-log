import Link from 'next/link';
import { Suspense } from 'react';
import { requireAdmin } from '@/lib/auth/admin';
import {
  formatDateTimeWIB,
  getTicketSourceBadgeClass,
  getTicketSourceLabel,
  getTicketStatusBadgeClass,
  getTicketStatusLabel,
  isTicketStatus,
} from '@/lib/format';
import { createClient } from '@/lib/supabase/server';
import { type TicketCategory } from '@/lib/validation';

type TicketListSearchParams = {
  status?: string | string[];
  category?: string | string[];
  q?: string | string[];
};

type TicketListRow = {
  id: string;
  code: string;
  category_id: number;
  description: string;
  status: string;
  source: string;
  is_demo: boolean;
  created_at: string;
  categories: { name: string } | { name: string }[] | null;
};

function getSingleParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) {
    return value[0] ?? '';
  }
  return value ?? '';
}

function getCategoryName(categories: TicketListRow['categories']): string {
  if (!categories) {
    return 'Lainnya';
  }
  if (Array.isArray(categories)) {
    return categories[0]?.name ?? 'Lainnya';
  }
  return categories.name;
}

function escapeIlikePattern(value: string): string {
  return value.replace(/[%_\\]/g, '\\$&');
}

async function TicketListLoader({
  searchParams,
}: {
  searchParams: Promise<TicketListSearchParams>;
}) {
  await requireAdmin();
  const resolvedParams = await searchParams;

  const rawStatus = getSingleParam(resolvedParams.status).trim();
  const statusFilter = isTicketStatus(rawStatus) ? rawStatus : '';

  const rawCategory = getSingleParam(resolvedParams.category).trim();
  const parsedCategoryId = /^\d+$/.test(rawCategory)
    ? Number.parseInt(rawCategory, 10)
    : null;
  const categoryFilter =
    parsedCategoryId && Number.isSafeInteger(parsedCategoryId)
      ? parsedCategoryId
      : null;

  const searchQuery = getSingleParam(resolvedParams.q).trim().toUpperCase();

  const supabase = await createClient();

  const { data: categoriesData, error: categoriesError } = await supabase
    .from('categories')
    .select('id, name, sort_order')
    .eq('kind', 'ticket')
    .eq('active', true)
    .order('sort_order', { ascending: true })
    .order('id', { ascending: true });

  const categories = (categoriesData ?? []) as TicketCategory[];

  let ticketQuery = supabase
    .from('tickets')
    .select(
      'id, code, category_id, description, status, source, is_demo, created_at, categories(name)',
    )
    .order('created_at', { ascending: false });

  if (statusFilter) {
    ticketQuery = ticketQuery.eq('status', statusFilter);
  }

  if (categoryFilter) {
    ticketQuery = ticketQuery.eq('category_id', categoryFilter);
  }

  if (searchQuery.length > 0) {
    ticketQuery = ticketQuery.ilike(
      'code',
      `%${escapeIlikePattern(searchQuery)}%`,
    );
  }

  const { data: ticketsData, error: ticketsError } = await ticketQuery;
  const tickets = (ticketsData ?? []) as TicketListRow[];

  const hasActiveFilter = Boolean(
    statusFilter || categoryFilter || searchQuery.length > 0,
  );

  return (
    <div className="space-y-5">
      <form
        method="GET"
        action="/admin/tiket"
        className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
      >
        <div className="space-y-1.5">
          <label
            htmlFor="filter-q"
            className="block text-base font-semibold text-slate-900"
          >
            Cari Kode Tiket
          </label>
          <input
            id="filter-q"
            name="q"
            type="text"
            defaultValue={searchQuery}
            placeholder="Contoh: LK-2A7K9P"
            className="min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 font-mono text-base uppercase text-slate-900 placeholder:font-sans placeholder:normal-case placeholder:text-slate-400 focus:border-emerald-700 focus:outline-2 focus:outline-emerald-700"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label
              htmlFor="filter-status"
              className="block text-base font-semibold text-slate-900"
            >
              Filter Status
            </label>
            <select
              id="filter-status"
              name="status"
              defaultValue={statusFilter}
              className="min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-base text-slate-900 focus:border-emerald-700 focus:outline-2 focus:outline-emerald-700"
            >
              <option value="">Semua status</option>
              <option value="received">Diterima</option>
              <option value="in_progress">Diproses</option>
              <option value="done">Selesai</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="filter-category"
              className="block text-base font-semibold text-slate-900"
            >
              Filter Kategori
            </label>
            <select
              id="filter-category"
              name="category"
              defaultValue={categoryFilter ? String(categoryFilter) : ''}
              disabled={Boolean(categoriesError)}
              className="min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-base text-slate-900 focus:border-emerald-700 focus:outline-2 focus:outline-emerald-700 disabled:bg-slate-100"
            >
              <option value="">Semua kategori</option>
              {categories.map((category) => (
                <option key={category.id} value={String(category.id)}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            type="submit"
            className="flex min-h-[48px] w-full items-center justify-center rounded-xl bg-emerald-700 px-4 py-3 text-base font-semibold text-white hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
          >
            Terapkan Filter
          </button>
          {hasActiveFilter ? (
            <Link
              href="/admin/tiket"
              className="flex min-h-[48px] w-full items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-3 text-base font-semibold text-slate-900 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-800 sm:w-auto sm:min-w-[120px]"
            >
              Reset
            </Link>
          ) : null}
        </div>
      </form>

      {ticketsError ? (
        <section
          role="alert"
          className="rounded-xl border border-red-300 bg-red-50 p-5 text-base text-red-900"
        >
          Daftar tiket belum dapat dimuat. Silakan muat ulang halaman ini.
        </section>
      ) : tickets.length === 0 ? (
        <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 className="text-lg font-bold text-slate-900">
            {hasActiveFilter
              ? 'Tidak ada tiket yang cocok'
              : 'Belum ada tiket masuk'}
          </h2>
          <p className="text-base text-slate-700">
            {hasActiveFilter
              ? 'Coba ubah kata kunci kode atau reset filter untuk melihat semua tiket.'
              : 'Tiket yang dikirim warga atau diinput pengurus akan tampil di sini.'}
          </p>
        </section>
      ) : (
        <div className="space-y-3">
          <p className="text-sm font-medium text-slate-700">
            Menampilkan {tickets.length} tiket
          </p>

          <ul className="space-y-3">
            {tickets.map((ticket) => (
              <li
                key={ticket.id}
                className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-mono text-xl font-bold tracking-wider text-slate-900">
                      {ticket.code}
                    </p>
                    <p className="text-sm font-medium text-slate-700">
                      {getCategoryName(ticket.categories)}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-sm font-semibold ${getTicketStatusBadgeClass(ticket.status)}`}
                    >
                      {getTicketStatusLabel(ticket.status)}
                    </span>
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-sm font-medium ${getTicketSourceBadgeClass(ticket.source)}`}
                    >
                      {getTicketSourceLabel(ticket.source)}
                    </span>
                  </div>
                </div>

                <p className="line-clamp-2 text-base text-slate-800">
                  {ticket.description}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                  <p className="text-sm text-slate-600">
                    {formatDateTimeWIB(ticket.created_at)}
                    {ticket.is_demo ? ' • Simulasi' : ''}
                  </p>

                  <Link
                    href={`/admin/tiket/${ticket.id}`}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-emerald-700 bg-white px-4 py-2 text-base font-semibold text-emerald-900 hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
                  >
                    Lihat Detail
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default function AdminTicketsPage({
  searchParams,
}: {
  searchParams: Promise<TicketListSearchParams>;
}) {
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Daftar Tiket Warga
          </h1>
          <p className="text-base text-slate-700">
            Pantau laporan masuk, perbarui status, dan catat tindak lanjut.
          </p>
        </div>

        <Link
          href="/admin/tiket/baru"
          className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-emerald-700 px-4 py-2.5 text-base font-semibold text-white hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
        >
          + Input Tiket Warga
        </Link>
      </div>

      <Suspense
        fallback={
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <p className="text-base text-slate-600">Memuat daftar tiket...</p>
          </div>
        }
      >
        <TicketListLoader searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
