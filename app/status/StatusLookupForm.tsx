'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { normalizeTicketCode } from '@/lib/validation';

export function StatusLookupForm() {
  const router = useRouter();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalized = normalizeTicketCode(code);

    if (!normalized) {
      setError('Masukkan kode tiket terlebih dahulu.');
      return;
    }

    setError(null);
    setCode(normalized);
    router.push(`/status/${encodeURIComponent(normalized)}`);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {error ? (
        <div
          role="alert"
          className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-base text-red-900"
        >
          {error}
        </div>
      ) : null}

      <div className="space-y-1.5">
        <label
          htmlFor="ticketCode"
          className="block text-base font-semibold text-slate-900"
        >
          Kode Tiket
        </label>
        <input
          id="ticketCode"
          name="ticketCode"
          type="text"
          value={code}
          onChange={(e) => {
            setCode(e.target.value.toUpperCase());
            if (error) {
              setError(null);
            }
          }}
          onBlur={() => setCode((prev) => normalizeTicketCode(prev))}
          placeholder="Contoh: LK-2A7K9P"
          autoCapitalize="characters"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          maxLength={20}
          aria-invalid={Boolean(error)}
          className="min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 font-mono text-lg tracking-wider text-slate-900 uppercase placeholder:font-sans placeholder:text-base placeholder:tracking-normal placeholder:normal-case placeholder:text-slate-400 focus:border-emerald-700 focus:outline-2 focus:outline-emerald-700"
        />
        <p className="text-sm text-slate-600">
          Masukkan kode tiket yang dimulai dengan LK- (contoh: LK-2A7K9P).
        </p>
      </div>

      <button
        type="submit"
        className="flex min-h-[48px] w-full items-center justify-center rounded-xl bg-emerald-700 px-4 py-3 text-base font-semibold text-white hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
      >
        Cek Status
      </button>
    </form>
  );
}
