'use client';

import imageCompression from 'browser-image-compression';
import {
  useActionState,
  useEffect,
  useRef,
  useState,
  useTransition,
} from 'react';
import {
  type ActivityCategory,
  createActivitySchema,
  isAllowedPhotoMime,
  MAX_PHOTO_BYTES,
  TARGET_COMPRESSED_PHOTO_MB,
} from '@/lib/validation';
import {
  type ActivityFieldErrors,
  type ActivityFormState,
  createActivityAction,
} from '../actions';

const initialState: ActivityFormState = {
  error: null,
  fieldErrors: {},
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

export function ActivityForm({
  categories,
  defaultDate,
}: {
  categories: ActivityCategory[];
  defaultDate: string;
}) {
  const [serverState, formAction, isActionPending] = useActionState(
    createActivityAction,
    initialState,
  );
  const [isTransitionPending, startTransition] = useTransition();

  const [activityDate, setActivityDate] = useState(defaultDate);
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [description, setDescription] = useState('');

  const [compressedPhoto, setCompressedPhoto] = useState<File | null>(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  const [isCompressing, setIsCompressing] = useState(false);
  const [photoClientError, setPhotoClientError] = useState<string | null>(null);

  const [clientError, setClientError] = useState<string | null>(null);
  const [clientFieldErrors, setClientFieldErrors] =
    useState<ActivityFieldErrors>({});
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return () => {
      if (photoPreviewUrl) {
        URL.revokeObjectURL(photoPreviewUrl);
      }
    };
  }, [photoPreviewUrl]);

  const isBusy = isActionPending || isTransitionPending || isCompressing;

  const activeFieldErrors: ActivityFieldErrors = {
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

    const parsed = createActivitySchema.safeParse({
      activityDate,
      startTime,
      endTime,
      categoryId,
      description,
    });

    if (!parsed.success) {
      const errors: ActivityFieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (typeof key === 'string' && !(key in errors)) {
          errors[key as keyof ActivityFieldErrors] = issue.message;
        }
      }

      setClientFieldErrors(errors);
      setClientError(
        parsed.error.issues[0]?.message ??
          'Periksa kembali isian catatan kegiatan.',
      );
      return;
    }

    if (photoClientError) {
      setClientError(photoClientError);
      return;
    }

    const formData = new FormData();
    formData.set('activityDate', activityDate);
    formData.set('startTime', startTime);
    formData.set('endTime', endTime);
    formData.set('categoryId', categoryId);
    formData.set('description', description);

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
          htmlFor="activityDate"
          className="block text-base font-semibold text-slate-900"
        >
          Tanggal Kegiatan <span className="text-red-700">*</span>
        </label>
        <input
          id="activityDate"
          name="activityDate"
          type="date"
          required
          disabled={isBusy}
          value={activityDate}
          onChange={(e) => setActivityDate(e.target.value)}
          aria-invalid={Boolean(activeFieldErrors.activityDate)}
          className="min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-base text-slate-900 focus:border-emerald-700 focus:outline-2 focus:outline-emerald-700 disabled:bg-slate-100"
        />
        {activeFieldErrors.activityDate ? (
          <p className="text-sm text-red-800">
            {activeFieldErrors.activityDate}
          </p>
        ) : null}
      </div>

      <div className="space-y-4">
        <div className="space-y-1.5">
          <label
            htmlFor="startTime"
            className="block text-base font-semibold text-slate-900"
          >
            Waktu Mulai{' '}
            <span className="font-normal text-slate-600">(opsional)</span>
          </label>
          <input
            id="startTime"
            name="startTime"
            type="time"
            disabled={isBusy}
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            aria-invalid={Boolean(activeFieldErrors.startTime)}
            className="min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-base text-slate-900 focus:border-emerald-700 focus:outline-2 focus:outline-emerald-700 disabled:bg-slate-100"
          />
          {activeFieldErrors.startTime ? (
            <p className="text-sm text-red-800">
              {activeFieldErrors.startTime}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="endTime"
            className="block text-base font-semibold text-slate-900"
          >
            Waktu Selesai{' '}
            <span className="font-normal text-slate-600">(opsional)</span>
          </label>
          <input
            id="endTime"
            name="endTime"
            type="time"
            disabled={isBusy}
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
            aria-invalid={Boolean(activeFieldErrors.endTime)}
            className="min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-base text-slate-900 focus:border-emerald-700 focus:outline-2 focus:outline-emerald-700 disabled:bg-slate-100"
          />
          {activeFieldErrors.endTime ? (
            <p className="text-sm text-red-800">{activeFieldErrors.endTime}</p>
          ) : null}
        </div>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="categoryId"
          className="block text-base font-semibold text-slate-900"
        >
          Kategori Kegiatan <span className="text-red-700">*</span>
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
          Uraian Kegiatan <span className="text-red-700">*</span>
        </label>
        <textarea
          id="description"
          name="description"
          rows={4}
          required
          minLength={3}
          maxLength={1000}
          disabled={isBusy}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          aria-invalid={Boolean(activeFieldErrors.description)}
          placeholder="Contoh: Pendampingan pembagian makanan bergizi untuk balita dan ibu menyusui..."
          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-2 focus:outline-emerald-700 disabled:bg-slate-100"
        />
        <p className="text-sm text-slate-600">
          Tuliskan ringkasan kegiatan lapangan atau pelayanan (3–1000 karakter).
        </p>
        {activeFieldErrors.description ? (
          <p className="text-sm text-red-800">
            {activeFieldErrors.description}
          </p>
        ) : null}
      </div>

      <div className="space-y-2">
        <label
          htmlFor="photo"
          className="block text-base font-semibold text-slate-900"
        >
          Foto Dokumentasi{' '}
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
          Format JPG, PNG, atau WebP. Foto diperkecil otomatis (maks. 4 MB).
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
              alt="Pratinjau foto dokumentasi kegiatan"
              className="max-h-52 w-full rounded-lg object-contain"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm text-slate-700">
                Siap diunggah ({formatFileSize(compressedPhoto.size)})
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

      <button
        type="submit"
        disabled={isBusy}
        className="flex min-h-[48px] w-full items-center justify-center rounded-xl bg-emerald-700 px-4 py-3 text-base font-semibold text-white hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800 disabled:cursor-not-allowed disabled:bg-emerald-400"
      >
        {isCompressing
          ? 'Memproses Foto...'
          : isActionPending || isTransitionPending
            ? 'Menyimpan Kegiatan...'
            : 'Simpan Kegiatan'}
      </button>
    </form>
  );
}
