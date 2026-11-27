'use client';

import { useActionState, useState, useTransition } from 'react';
import { type TicketStatus } from '@/lib/format';
import { updateTicketStatusSchema } from '@/lib/validation';
import {
  type UpdateStatusFieldErrors,
  type UpdateStatusFormState,
  updateTicketStatusAction,
} from '../actions';

const initialState: UpdateStatusFormState = {
  error: null,
  successMessage: null,
  fieldErrors: {},
};

export function TicketStatusForm({
  ticketId,
  currentStatus,
}: {
  ticketId: string;
  currentStatus: TicketStatus;
}) {
  const [serverState, formAction, isActionPending] = useActionState(
    updateTicketStatusAction,
    initialState,
  );
  const [isTransitionPending, startTransition] = useTransition();

  const [status, setStatus] = useState<TicketStatus>(currentStatus);
  const [note, setNote] = useState('');
  const [clientError, setClientError] = useState<string | null>(null);
  const [clientFieldErrors, setClientFieldErrors] =
    useState<UpdateStatusFieldErrors>({});

  const isBusy = isActionPending || isTransitionPending;

  const activeFieldErrors: UpdateStatusFieldErrors = {
    ...serverState.fieldErrors,
    ...clientFieldErrors,
  };

  const activeError = clientError ?? serverState.error ?? null;

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isBusy) {
      return;
    }

    setClientError(null);
    setClientFieldErrors({});

    const parsed = updateTicketStatusSchema.safeParse({
      ticketId,
      status,
      note,
    });

    if (!parsed.success) {
      const errors: UpdateStatusFieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if ((key === 'status' || key === 'note') && !(key in errors)) {
          errors[key] = issue.message;
        }
      }

      setClientFieldErrors(errors);
      setClientError(
        parsed.error.issues[0]?.message ??
          'Periksa kembali pilihan status atau catatan internal.',
      );
      return;
    }

    const formData = new FormData();
    formData.set('ticketId', ticketId);
    formData.set('status', status);
    formData.set('note', note);

    startTransition(() => {
      formAction(formData);
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {activeError ? (
        <div
          role="alert"
          className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-base text-red-900"
        >
          {activeError}
        </div>
      ) : null}

      {!activeError && serverState.successMessage ? (
        <div
          role="status"
          className="rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-base font-medium text-emerald-950"
        >
          {serverState.successMessage}
        </div>
      ) : null}

      <div className="space-y-1.5">
        <label
          htmlFor="status"
          className="block text-base font-semibold text-slate-900"
        >
          Ubah Status Tiket
        </label>
        <select
          id="status"
          name="status"
          disabled={isBusy}
          value={status}
          onChange={(e) => setStatus(e.target.value as TicketStatus)}
          aria-invalid={Boolean(activeFieldErrors.status)}
          className="min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-base text-slate-900 focus:border-emerald-700 focus:outline-2 focus:outline-emerald-700 disabled:bg-slate-100"
        >
          <option value="received">Diterima</option>
          <option value="in_progress">Diproses</option>
          <option value="done">Selesai</option>
        </select>
        {activeFieldErrors.status ? (
          <p className="text-sm text-red-800">{activeFieldErrors.status}</p>
        ) : null}
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="note"
          className="block text-base font-semibold text-slate-900"
        >
          Catatan Internal{' '}
          <span className="font-normal text-slate-600">(opsional)</span>
        </label>
        <textarea
          id="note"
          name="note"
          rows={3}
          maxLength={500}
          disabled={isBusy}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          aria-invalid={Boolean(activeFieldErrors.note)}
          placeholder="Contoh: Surat pengantar sudah ditandatangani, warga diminta mengambil sore ini."
          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-2 focus:outline-emerald-700 disabled:bg-slate-100"
        />
        <p className="text-sm text-slate-600">
          Catatan internal hanya terlihat oleh admin (maks. 500 karakter) dan
          tidak pernah tampil di halaman status publik.
        </p>
        {activeFieldErrors.note ? (
          <p className="text-sm text-red-800">{activeFieldErrors.note}</p>
        ) : null}
      </div>

      <button
        type="submit"
        disabled={isBusy}
        className="flex min-h-[48px] w-full items-center justify-center rounded-xl bg-emerald-700 px-4 py-3 text-base font-semibold text-white hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800 disabled:cursor-not-allowed disabled:bg-emerald-400"
      >
        {isBusy ? 'Menyimpan Perubahan...' : 'Simpan Perubahan Status'}
      </button>
    </form>
  );
}
