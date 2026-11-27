import Link from 'next/link';
import { Suspense } from 'react';
import { requireAdmin } from '@/lib/auth/admin';
import {
  formatActivityDateID,
  formatActivityTimeRange,
  formatMonthYearID,
  getCurrentMonthJakarta,
  getMonthDateBounds,
} from '@/lib/format';
import { createActivityPhotoSignedUrl } from '@/lib/storage/activity-photo';
import { createClient } from '@/lib/supabase/server';
import { isValidMonthParam } from '@/lib/validation';

type ActivitySearchParams = {
  bulan?: string | string[];
  baru?: string | string[];
};

type ActivityRow = {
  id: string;
  activity_date: string;
  start_time: string | null;
  end_time: string | null;
  description: string;
  photo_path: string | null;
  is_demo: boolean;
  categories: { name: string } | { name: string }[] | null;
};

type ActivityWithPhotoUrl = ActivityRow & {
  signedPhotoUrl: string | null;
};

function getSingleParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) {
    return value[0] ?? '';
  }
  return value ?? '';
}

function getCategoryName(categories: ActivityRow['categories']): string {
  if (!categories) {
    return 'Lainnya';
  }
  if (Array.isArray(categories)) {
    return categories[0]?.name ?? 'Lainnya';
  }
  return categories.name;
}

async function ActivityListLoader({
  searchParams,
}: {
  searchParams: Promise<ActivitySearchParams>;
}) {
  await requireAdmin();
  const resolvedParams = await searchParams;

  const currentMonth = getCurrentMonthJakarta();
  const rawMonth = getSingleParam(resolvedParams.bulan).trim();
  const selectedMonth = isValidMonthParam(rawMonth) ? rawMonth : currentMonth;
  const monthBounds =
    getMonthDateBounds(selectedMonth) ?? getMonthDateBounds(currentMonth)!;
  const isNewlyCreated = getSingleParam(resolvedParams.baru).trim() === '1';

  const supabase = await createClient();

  const { data: activitiesData, error: activitiesError } = await supabase
    .from('activities')
    .select(
      'id, activity_date, start_time, end_time, description, photo_path, is_demo, categories(name)',
    )
    .gte('activity_date', monthBounds.startDate)
    .lt('activity_date', monthBounds.nextMonthStartDate)
    .order('activity_date', { ascending: false })
    .order('start_time', { ascending: false, nullsFirst: false })
    .order('created_at', { ascending: false });

  const rawActivities = (activitiesData ?? []) as ActivityRow[];

  const activities: ActivityWithPhotoUrl[] = await Promise.all(
    rawActivities.map(async (activity) => ({
      ...activity,
      signedPhotoUrl: activity.photo_path
        ? await createActivityPhotoSignedUrl(activity.photo_path)
        : null,
    })),
  );

  const selectedMonthLabel = formatMonthYearID(selectedMonth);

  return (
    <div className="space-y-5">
      {isNewlyCreated ? (
        <div
          role="status"
          className="rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-base font-medium text-emerald-950"
        >
          Kegiatan baru berhasil disimpan ke catatan bulan {selectedMonthLabel}.
        </div>
      ) : null}

      <form
        method="GET"
        action="/admin/kegiatan"
        className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
      >
        <div className="space-y-1.5">
          <label
            htmlFor="filter-bulan"
            className="block text-base font-semibold text-slate-900"
          >
            Pilih Bulan Kegiatan
          </label>
          <input
            id="filter-bulan"
            name="bulan"
            type="month"
            defaultValue={selectedMonth}
            className="min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-base text-slate-900 focus:border-emerald-700 focus:outline-2 focus:outline-emerald-700"
          />
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            type="submit"
            className="flex min-h-[48px] w-full items-center justify-center rounded-xl bg-emerald-700 px-4 py-3 text-base font-semibold text-white hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
          >
            Tampilkan
          </button>
          {selectedMonth !== currentMonth ? (
            <Link
              href="/admin/kegiatan"
              className="flex min-h-[48px] w-full items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-3 text-base font-semibold text-slate-900 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-800 sm:w-auto sm:min-w-[140px]"
            >
              Bulan Ini
            </Link>
          ) : null}
        </div>
      </form>

      {activitiesError ? (
        <section
          role="alert"
          className="rounded-xl border border-red-300 bg-red-50 p-5 text-base text-red-900"
        >
          Daftar kegiatan belum dapat dimuat. Silakan muat ulang halaman ini.
        </section>
      ) : activities.length === 0 ? (
        <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 className="text-lg font-bold text-slate-900">
            Belum ada catatan kegiatan pada {selectedMonthLabel}
          </h2>
          <p className="text-base text-slate-700">
            Kegiatan yang Anda catat pada bulan {selectedMonthLabel} akan
            tampil di sini.
          </p>
          <Link
            href="/admin/kegiatan/baru"
            className="inline-flex min-h-[48px] w-full items-center justify-center rounded-xl bg-emerald-700 px-4 py-3 text-base font-semibold text-white hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800 sm:w-auto"
          >
            + Catat Kegiatan
          </Link>
        </section>
      ) : (
        <div className="space-y-3">
          <p className="text-sm font-medium text-slate-700">
            Menampilkan {activities.length} kegiatan pada {selectedMonthLabel}
          </p>

          <ul className="space-y-4">
            {activities.map((activity) => {
              const timeRange = formatActivityTimeRange(
                activity.start_time,
                activity.end_time,
              );

              return (
                <li
                  key={activity.id}
                  className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="space-y-1">
                      <p className="text-base font-bold text-slate-900">
                        {formatActivityDateID(activity.activity_date)}
                      </p>
                      {timeRange ? (
                        <p className="text-sm font-medium text-slate-600">
                          {timeRange}
                        </p>
                      ) : null}
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      <span className="inline-flex items-center rounded-full border border-emerald-300 bg-emerald-50 px-3 py-0.5 text-sm font-semibold text-emerald-950">
                        {getCategoryName(activity.categories)}
                      </span>
                      {activity.is_demo ? (
                        <span className="inline-flex items-center rounded-full border border-slate-300 bg-slate-100 px-3 py-0.5 text-sm font-medium text-slate-700">
                          Data contoh
                        </span>
                      ) : null}
                    </div>
                  </div>

                  <p className="whitespace-pre-line text-base text-slate-800">
                    {activity.description}
                  </p>

                  {activity.photo_path ? (
                    <div className="space-y-2 border-t border-slate-100 pt-3">
                      {activity.signedPhotoUrl ? (
                        <>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={activity.signedPhotoUrl}
                            alt={`Dokumentasi kegiatan ${getCategoryName(activity.categories)} tanggal ${formatActivityDateID(activity.activity_date)}`}
                            className="max-h-80 w-full rounded-xl border border-slate-200 bg-slate-50 object-contain"
                          />
                          <p className="text-sm text-slate-600">
                            Foto dimuat lewat tautan privat sementara (berlaku 5
                            menit).
                          </p>
                        </>
                      ) : (
                        <p role="alert" className="text-sm text-red-800">
                          Foto dokumentasi tidak dapat dimuat saat ini.
                        </p>
                      )}
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}

export default function AdminActivitiesPage({
  searchParams,
}: {
  searchParams: Promise<ActivitySearchParams>;
}) {
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Catatan Kegiatan</h1>
          <p className="text-base text-slate-700">
            Arsip harian kegiatan Kepala Lingkungan per bulan.
          </p>
        </div>

        <Link
          href="/admin/kegiatan/baru"
          className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-emerald-700 px-4 py-2.5 text-base font-semibold text-white hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
        >
          + Catat Kegiatan
        </Link>
      </div>

      <Suspense
        fallback={
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <p className="text-base text-slate-600">
              Memuat daftar kegiatan...
            </p>
          </div>
        }
      >
        <ActivityListLoader searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
