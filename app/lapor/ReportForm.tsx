'use client';

import imageCompression from 'browser-image-compression';
import Link from 'next/link';
import {
  useActionState,
  useEffect,
  useRef,
  useState,
  useTransition,
} from 'react';
import {
  isAllowedPhotoMime,
  MAX_PHOTO_BYTES,
  reportTicketSchema,
  TARGET_COMPRESSED_PHOTO_MB,
  type TicketCategory,
} from '@/lib/validation';
import {
  type ReportFieldErrors,
  type ReportFormState,
  submitReportAction,
} from './actions';

const initialState: ReportFormState = {
  error: null,
  fieldErrors: {},
  submittedCode: null,
};

function formatFileSize(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  if (bytes < 1024 * 1024) {
    return `${Math.round(bytes / 1024)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function ReportConfirmationCard({
  code,
  onCreateAnother,
}: {
  code: string;
  onCreateAnother: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);

  const shareText = `Kode laporan LingkunganLog saya: ${code}. Simpan kode ini untuk cek status.`;
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;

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
      className="space-y-5 rounded-xl border border-emerald-300 bg-white p-5 shadow-xs"
    >
      <div className="space-y-2">
        <span className="inline-block rounded-full bg-emerald-100 px-3 py-1 text-sm font-semibold text-emerald-900">
          Laporan Diterima
        </span>
        <h2 className="text-xl font-bold text-slate-900">
          Laporan berhasil dikirim
        </h2>
        <p className="text-base text-slate-700">
          Simpan kode ini untuk cek status.
        </p>
      </div>

      <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-5 text-center">
        <p className="text-sm font-medium text-emerald-900">Kode Tiket Anda</p>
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

      <div className="flex flex-col gap-3">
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

      <div className="flex flex-col gap-2 border-t border-slate-200 pt-4">
        <button
          type="button"
          onClick={onCreateAnother}
          className="flex min-h-[44px] w-full items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-base font-medium text-slate-900 hover:bg-slate-100"
        >
          Buat Laporan Lain
        </button>
        <Link
          href="/"
          className="flex min-h-[44px] w-full items-center justify-center text-base font-medium text-emerald-800 underline underline-offset-4 hover:text-emerald-950"
        >
          Kembali ke Beranda
        </Link>
      </div>
    </section>
  );
}

function ReportFormInner({
  categories,
  onReset,
}: {
  categories: TicketCategory[];
  onReset: () => void;
}) {
  const [serverState, formAction, isActionPending] = useActionState(
    submitReportAction,
    initialState,
  );
  const [isTransitionPending, startTransition] = useTransition();

  const [categoryId, setCategoryId] = useState('');
  const [description, setDescription] = useState('');
  const [locationHint, setLocationHint] = useState('');
  const [reporterName, setReporterName] = useState('');
  const [reporterPhone, setReporterPhone] = useState('');

  const [compressedPhoto, setCompressedPhoto] = useState<File | null>(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  const [isCompressing, setIsCompressing] = useState(false);
  const [photoClientError, setPhotoClientError] = useState<string | null>(null);

  const [clientError, setClientError] = useState<string | null>(null);
  const [clientFieldErrors, setClientFieldErrors] = useState<ReportFieldErrors>(
    {},
  );
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return () => {
      if (photoPreviewUrl) {
        URL.revokeObjectURL(photoPreviewUrl);
      }
    };
  }, [photoPreviewUrl]);

  if (serverState.submittedCode) {
    return (
      <ReportConfirmationCard
        code={serverState.submittedCode}
        onCreateAnother={onReset}
      />
    );
  }

  const isBusy = isActionPending || isTransitionPending || isCompressing;

  const activeFieldErrors: ReportFieldErrors = {
    ...serverState.fieldErrors,
    ...clientFieldErrors,
    ...(photoClientError ? { photo: photoClientError } : {}),
  };

  const activeTopError =
    clientError ?? photoClientError ?? serverState.error ?? null;

  function clearSelectedPhoto() {
    if (photoPreviewUrl) {
      URL.revokeObjectURL(photoPreviewUrl);
    }
    setCompressedPhoto(null);
    setPhotoPreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }

  async function handlePhotoChange(
    event: React.ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0];
    setPhotoClientError(null);
    setClientError(null);

    if (!file) {
      clearSelectedPhoto();
      return;
    }

    if (!isAllowedPhotoMime(file.type)) {
      clearSelectedPhoto();
      setPhotoClientError('Format foto harus JPG, PNG, atau WebP.');
      return;
    }

    if (file.size <= 0) {
      clearSelectedPhoto();
      setPhotoClientError('File foto kosong, silakan pilih foto lain.');
      return;
    }

    setIsCompressing(true);
    try {
      const compressedFile = await imageCompression(file, {
        maxSizeMB: TARGET_COMPRESSED_PHOTO_MB,
        maxWidthOrHeight: 1600,
        useWebWorker: true,
        initialQuality: 0.82,
      });

      if (compressedFile.size > MAX_PHOTO_BYTES) {
        clearSelectedPhoto();
        setPhotoClientError('Foto terlalu besar, coba foto lain.');
        return;
      }

      if (photoPreviewUrl) {
        URL.revokeObjectURL(photoPreviewUrl);
      }

      setCompressedPhoto(compressedFile);
      setPhotoPreviewUrl(URL.createObjectURL(compressedFile));
    } catch {
      if (file.size <= MAX_PHOTO_BYTES) {
        if (photoPreviewUrl) {
          URL.revokeObjectURL(photoPreviewUrl);
        }
        setCompressedPhoto(file);
        setPhotoPreviewUrl(URL.createObjectURL(file));
      } else {
        clearSelectedPhoto();
        setPhotoClientError('Foto terlalu besar, coba foto lain.');
      }
    } finally {
      setIsCompressing(false);
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isBusy) {
      return;
    }

    setClientError(null);
    setClientFieldErrors({});

    const parsed = reportTicketSchema.safeParse({
      categoryId,
      description,
      locationHint,
      reporterName,
      reporterPhone,
    });

    if (!parsed.success) {
      const errors: ReportFieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (typeof key === 'string' && !(key in errors)) {
          errors[key as keyof ReportFieldErrors] = issue.message;
        }
      }

      setClientFieldErrors(errors);
      setClientError(
        parsed.error.issues[0]?.message ??
          'Periksa kembali isian laporan Anda.',
      );
      return;
    }

    if (photoClientError) {
      setClientError(photoClientError);
      return;
    }

    const formData = new FormData();
    formData.set('categoryId', categoryId);
    formData.set('description', description);
    formData.set('locationHint', locationHint);
    formData.set('reporterName', reporterName);
    formData.set('reporterPhone', reporterPhone);

    if (compressedPhoto) {
      formData.set('photo', compressedPhoto, compressedPhoto.name);
    }

    startTransition(() => {
      formAction(formData);
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      {activeTopError ? (
        <div
          role="alert"
          className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-base text-red-900"
        >
          {activeTopError}
        </div>
      ) : null}

      <div className="space-y-1.5">
        <label
          htmlFor="categoryId"
          className="block text-base font-semibold text-slate-900"
        >
          Kategori Laporan <span className="text-red-700">*</span>
        </label>
        <select
          id="categoryId"
          name="categoryId"
          required
          disabled={isBusy}
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          aria-invalid={Boolean(activeFieldErrors.categoryId)}
          className="min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-base text-slate-900 focus:border-emerald-700 focus:outline-2 focus:outline-emerald-700 disabled:bg-slate-100"
        >
          <option value="">-- Pilih kategori --</option>
          {categories.map((category) => (
            <option key={category.id} value={String(category.id)}>
              {category.name}
            </option>
          ))}
        </select>
        {activeFieldErrors.categoryId ? (
          <p className="text-sm text-red-800">{activeFieldErrors.categoryId}</p>
        ) : null}
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="description"
          className="block text-base font-semibold text-slate-900"
        >
          Deskripsi Singkat <span className="text-red-700">*</span>
        </label>
        <textarea
          id="description"
          name="description"
          rows={4}
          required
          minLength={5}
          maxLength={1000}
          disabled={isBusy}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          aria-invalid={Boolean(activeFieldErrors.description)}
          placeholder="Contoh: Mohon pengurusan surat pengantar izin usaha warung..."
          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-2 focus:outline-emerald-700 disabled:bg-slate-100"
        />
        <p className="text-sm text-slate-600">
          Tuliskan keperluan atau masalah secara singkat (5–1000 karakter).
        </p>
        {activeFieldErrors.description ? (
          <p className="text-sm text-red-800">
            {activeFieldErrors.description}
          </p>
        ) : null}
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="locationHint"
          className="block text-base font-semibold text-slate-900"
        >
          Patokan Lokasi{' '}
          <span className="font-normal text-slate-600">(opsional)</span>
        </label>
        <input
          id="locationHint"
          name="locationHint"
          type="text"
          maxLength={200}
          disabled={isBusy}
          value={locationHint}
          onChange={(e) => setLocationHint(e.target.value)}
          aria-invalid={Boolean(activeFieldErrors.locationHint)}
          placeholder="Contoh: depan rumah no. 12"
          className="min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-base text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-2 focus:outline-emerald-700 disabled:bg-slate-100"
        />
        <p className="text-sm text-slate-600">
          Cukup tulis patokan sekitar lokasi (tanpa perlu GPS).
        </p>
        {activeFieldErrors.locationHint ? (
          <p className="text-sm text-red-800">
            {activeFieldErrors.locationHint}
          </p>
        ) : null}
      </div>

      <div className="space-y-2">
        <label
          htmlFor="photo"
          className="block text-base font-semibold text-slate-900"
        >
          Foto Pendukung{' '}
          <span className="font-normal text-slate-600">(opsional)</span>
        </label>
        <input
          ref={fileInputRef}
          id="photo"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          disabled={isBusy}
          onChange={handlePhotoChange}
          aria-invalid={Boolean(activeFieldErrors.photo)}
          className="block min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-base text-slate-900 file:mr-3 file:min-h-[36px] file:rounded-lg file:border-0 file:bg-emerald-50 file:px-3 file:py-1.5 file:text-base file:font-semibold file:text-emerald-900 hover:file:bg-emerald-100 disabled:bg-slate-100"
        />
        <p className="text-sm text-slate-600">
          Format JPG, PNG, atau WebP. Foto akan diperkecil otomatis agar hemat
          kuota (maks. 4 MB).
        </p>

        {isCompressing ? (
          <p className="text-sm font-medium text-emerald-800">
            Memperkecil ukuran foto...
          </p>
        ) : null}

        {compressedPhoto && photoPreviewUrl ? (
          <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photoPreviewUrl}
              alt="Pratinjau foto laporan"
              className="max-h-52 w-full rounded-lg object-contain"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm text-slate-700">
                Siap dikirim ({formatFileSize(compressedPhoto.size)})
              </p>
              <button
                type="button"
                onClick={() => {
                  setPhotoClientError(null);
                  clearSelectedPhoto();
                }}
                disabled={isBusy}
                className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 hover:bg-slate-100"
              >
                Hapus Foto
              </button>
            </div>
          </div>
        ) : null}

        {activeFieldErrors.photo ? (
          <p className="text-sm text-red-800">{activeFieldErrors.photo}</p>
        ) : null}
      </div>

      <fieldset className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
        <legend className="px-1 text-base font-semibold text-slate-900">
          Kontak Pelapor (Opsional)
        </legend>
        <p className="text-sm text-slate-700">
          Nama dan nomor HP boleh dikosongkan. Hanya diisi jika Anda bersedia
          dihubungi Kepala Lingkungan bila perlu keterangan tambahan.
        </p>

        <div className="space-y-1.5">
          <label
            htmlFor="reporterName"
            className="block text-base font-medium text-slate-900"
          >
            Nama
          </label>
          <input
            id="reporterName"
            name="reporterName"
            type="text"
            autoComplete="name"
            maxLength={100}
            disabled={isBusy}
            value={reporterName}
            onChange={(e) => setReporterName(e.target.value)}
            aria-invalid={Boolean(activeFieldErrors.reporterName)}
            placeholder="Boleh dikosongkan"
            className="min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-base text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-2 focus:outline-emerald-700 disabled:bg-slate-100"
          />
          {activeFieldErrors.reporterName ? (
            <p className="text-sm text-red-800">
              {activeFieldErrors.reporterName}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="reporterPhone"
            className="block text-base font-medium text-slate-900"
          >
            Nomor HP / WhatsApp
          </label>
          <input
            id="reporterPhone"
            name="reporterPhone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            maxLength={20}
            disabled={isBusy}
            value={reporterPhone}
            onChange={(e) => setReporterPhone(e.target.value)}
            aria-invalid={Boolean(activeFieldErrors.reporterPhone)}
            placeholder="Contoh: 0812xxxxxxxx (opsional)"
            className="min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-base text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-2 focus:outline-emerald-700 disabled:bg-slate-100"
          />
          {activeFieldErrors.reporterPhone ? (
            <p className="text-sm text-red-800">
              {activeFieldErrors.reporterPhone}
            </p>
          ) : null}
        </div>
      </fieldset>

      <button
        type="submit"
        disabled={isBusy}
        className="flex min-h-[48px] w-full items-center justify-center rounded-xl bg-emerald-700 px-4 py-3 text-base font-semibold text-white hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800 disabled:cursor-not-allowed disabled:bg-emerald-400"
      >
        {isCompressing
          ? 'Memproses Foto...'
          : isActionPending || isTransitionPending
            ? 'Mengirim Laporan...'
            : 'Kirim Laporan'}
      </button>
    </form>
  );
}

export function ReportForm({ categories }: { categories: TicketCategory[] }) {
  const [formInstanceKey, setFormInstanceKey] = useState(0);

  return (
    <ReportFormInner
      key={formInstanceKey}
      categories={categories}
      onReset={() => setFormInstanceKey((value) => value + 1)}
    />
  );
}
