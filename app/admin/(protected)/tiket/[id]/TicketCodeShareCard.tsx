'use client';

import { useState } from 'react';
import { buildWhatsAppUrl } from '@/lib/format';

export function TicketCodeShareCard({
  code,
  reporterPhone,
}: {
  code: string;
  reporterPhone: string | null;
}) {
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);

  const shareText = `Halo, laporan Anda sudah kami catat di LingkunganLog dengan kode tiket: ${code}. Simpan kode ini untuk cek status perkembangan laporan.`;
  const whatsappUrl =
    buildWhatsAppUrl(reporterPhone, shareText) ??
    `https://wa.me/?text=${encodeURIComponent(shareText)}`;

  async function handleCopy() {
    setCopyFailed(false);
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopyFailed(true);
    }
  }

  return (
    <section
      aria-live="polite"
      className="space-y-4 rounded-xl border-2 border-emerald-500 bg-white p-5 shadow-xs"
    >
      <div className="space-y-1.5">
        <span className="inline-block rounded-full bg-emerald-100 px-3 py-1 text-sm font-semibold text-emerald-950">
          Tiket Berhasil Disimpan
        </span>
        <h2 className="text-xl font-bold text-slate-900">
          Bagikan kode tiket ini kepada warga.
        </h2>
      </div>

      <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-5 text-center">
        <p className="text-sm font-medium text-emerald-900">Kode Tiket</p>
        <p className="mt-1 font-mono text-3xl font-bold tracking-widest text-emerald-950 select-all">
          {code}
        </p>
      </div>

      {copyFailed ? (
        <p role="alert" className="text-sm text-red-800">
          Tidak dapat menyalin otomatis. Silakan catat kode di atas secara
          manual.
        </p>
      ) : null}

      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={handleCopy}
          className="flex min-h-[48px] w-full items-center justify-center rounded-xl bg-emerald-700 px-4 py-3 text-base font-semibold text-white hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
        >
          {copied ? 'Kode Disalin!' : 'Salin Kode'}
        </button>

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-[48px] w-full items-center justify-center rounded-xl border border-emerald-700 bg-white px-4 py-3 text-base font-semibold text-emerald-900 hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
        >
          Bagikan ke WhatsApp
        </a>
      </div>
    </section>
  );
}
