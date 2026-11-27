import { z } from 'zod';

export type TicketCategory = {
  id: number;
  name: string;
  sort_order: number;
};

export type ActivityCategory = {
  id: number;
  name: string;
  sort_order: number;
};

export const MONTH_PARAM_REGEX = /^(\d{4})-(0[1-9]|1[0-2])$/;

export function isValidMonthParam(value: string): boolean {
  return MONTH_PARAM_REGEX.test(value.trim());
}

export const MAX_PHOTO_BYTES = 4 * 1024 * 1024; // 4 MB (matches ticket-photos bucket limit)
export const TARGET_COMPRESSED_PHOTO_MB = 1;

export const TICKET_CODE_REGEX = /^LK-[23456789ABCDEFGHJKMNPQRSTVWXYZ]{6}$/;

export function normalizeTicketCode(input: string): string {
  return input.trim().toUpperCase();
}

export function isValidTicketCode(code: string): boolean {
  return TICKET_CODE_REGEX.test(normalizeTicketCode(code));
}

export const ALLOWED_PHOTO_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
] as const;

export type AllowedPhotoMimeType = (typeof ALLOWED_PHOTO_MIME_TYPES)[number];

export const PHOTO_EXTENSION_BY_MIME: Record<AllowedPhotoMimeType, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

const optionalTrimmedText = (maxLength: number, tooLongMessage: string) =>
  z
    .string()
    .trim()
    .max(maxLength, tooLongMessage)
    .transform((value) => (value.length === 0 ? null : value));

export const reportTicketSchema = z.object({
  categoryId: z
    .string()
    .trim()
    .min(1, 'Pilih kategori laporan terlebih dahulu.')
    .regex(/^\d+$/, 'Kategori laporan tidak valid.')
    .transform((value) => Number.parseInt(value, 10))
    .refine(
      (value) => Number.isSafeInteger(value) && value > 0,
      'Kategori laporan tidak valid.',
    ),
  description: z
    .string()
    .trim()
    .min(5, 'Deskripsi singkat minimal 5 karakter.')
    .max(1000, 'Deskripsi singkat maksimal 1000 karakter.'),
  locationHint: optionalTrimmedText(
    200,
    'Patokan lokasi maksimal 200 karakter.',
  ),
  reporterName: optionalTrimmedText(100, 'Nama maksimal 100 karakter.'),
  reporterPhone: optionalTrimmedText(20, 'Nomor HP maksimal 20 karakter.'),
});

export type ReportTicketInput = z.infer<typeof reportTicketSchema>;

export const ticketIdSchema = z
  .string()
  .trim()
  .uuid('ID tiket tidak valid.');

export const updateTicketStatusSchema = z.object({
  ticketId: ticketIdSchema,
  status: z.enum(['received', 'in_progress', 'done'], {
    message: 'Status tiket tidak valid.',
  }),
  note: optionalTrimmedText(
    500,
    'Catatan internal maksimal 500 karakter.',
  ),
});

export type UpdateTicketStatusInput = z.infer<typeof updateTicketStatusSchema>;

export function isAllowedPhotoMime(
  mimeType: string,
): mimeType is AllowedPhotoMimeType {
  return (ALLOWED_PHOTO_MIME_TYPES as readonly string[]).includes(mimeType);
}

/**
 * Validates photo MIME type and max file size (<= 4 MB).
 * Returns a plain Indonesian error message, or null when valid.
 */
export function validatePhotoMeta(
  file: Pick<File, 'type' | 'size'>,
): string | null {
  if (!isAllowedPhotoMime(file.type)) {
    return 'Format foto harus JPG, PNG, atau WebP.';
  }

  if (file.size <= 0) {
    return 'File foto kosong, silakan pilih foto lain.';
  }

  if (file.size > MAX_PHOTO_BYTES) {
    return 'Foto terlalu besar (maksimal 4 MB), coba foto lain.';
  }

  return null;
}

const DATE_YYYYMMDD_REGEX = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
const TIME_HHMM_REGEX = /^([01]\d|2[0-3]):([0-5]\d)(:[0-5]\d)?$/;

function isValidCalendarDate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) {
    return false;
  }

  const year = Number.parseInt(match[1], 10);
  const month = Number.parseInt(match[2], 10);
  const day = Number.parseInt(match[3], 10);
  const utc = new Date(Date.UTC(year, month - 1, day));

  return (
    utc.getUTCFullYear() === year &&
    utc.getUTCMonth() === month - 1 &&
    utc.getUTCDate() === day
  );
}

const optionalTimeField = (invalidMessage: string) =>
  z
    .string()
    .trim()
    .transform((value) => (value.length === 0 ? null : value))
    .refine(
      (value) => value === null || TIME_HHMM_REGEX.test(value),
      invalidMessage,
    )
    .transform((value) => (value ? value.slice(0, 5) : null));

export const createActivitySchema = z
  .object({
    activityDate: z
      .string()
      .trim()
      .min(1, 'Tanggal kegiatan wajib diisi.')
      .regex(DATE_YYYYMMDD_REGEX, 'Format tanggal kegiatan tidak valid.')
      .refine(isValidCalendarDate, 'Tanggal kegiatan tidak valid.'),
    startTime: optionalTimeField('Format waktu mulai tidak valid (JJ:MM).'),
    endTime: optionalTimeField('Format waktu selesai tidak valid (JJ:MM).'),
    categoryId: z
      .string()
      .trim()
      .min(1, 'Pilih kategori kegiatan terlebih dahulu.')
      .regex(/^\d+$/, 'Kategori kegiatan tidak valid.')
      .transform((value) => Number.parseInt(value, 10))
      .refine(
        (value) => Number.isSafeInteger(value) && value > 0,
        'Kategori kegiatan tidak valid.',
      ),
    description: z
      .string()
      .trim()
      .min(3, 'Uraian kegiatan minimal 3 karakter.')
      .max(1000, 'Uraian kegiatan maksimal 1000 karakter.'),
  })
  .superRefine((data, ctx) => {
    if (data.startTime && data.endTime && data.endTime < data.startTime) {
      ctx.addIssue({
        code: 'custom',
        path: ['endTime'],
        message: 'Waktu selesai tidak boleh lebih awal dari waktu mulai.',
      });
    }
  });

export type CreateActivityInput = z.infer<typeof createActivitySchema>;
