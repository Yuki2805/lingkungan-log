'use server';

import { randomBytes, randomUUID } from 'node:crypto';
import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';
import {
  type AllowedPhotoMimeType,
  MAX_PHOTO_BYTES,
  PHOTO_EXTENSION_BY_MIME,
  reportTicketSchema,
  validatePhotoMeta,
} from '@/lib/validation';

export type ReportFieldErrors = Partial<
  Record<
    | 'categoryId'
    | 'description'
    | 'locationHint'
    | 'reporterName'
    | 'reporterPhone'
    | 'photo',
    string
  >
>;

export type ReportFormState = {
  error: string | null;
  fieldErrors: ReportFieldErrors;
  submittedCode: string | null;
};

function detectImageMime(bytes: Uint8Array): AllowedPhotoMimeType | null {
  // JPEG magic bytes: FF D8 FF
  if (
    bytes.length >= 3 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff
  ) {
    return 'image/jpeg';
  }

  // PNG magic bytes: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return 'image/png';
  }

  // WebP magic bytes: RIFF....WEBP
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return 'image/webp';
  }

  return null;
}

function getFormString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === 'string' ? value : '';
}

/**
 * Validates a resident report with Zod, optionally uploads a compressed photo
 * to private storage via the server-only service-role client (I5), and creates
 * the ticket via the public `create_ticket` RPC.
 */
export async function submitReportAction(
  _prevState: ReportFormState,
  formData: FormData,
): Promise<ReportFormState> {
  const parsed = reportTicketSchema.safeParse({
    categoryId: getFormString(formData, 'categoryId'),
    description: getFormString(formData, 'description'),
    locationHint: getFormString(formData, 'locationHint'),
    reporterName: getFormString(formData, 'reporterName'),
    reporterPhone: getFormString(formData, 'reporterPhone'),
  });

  const fieldErrors: ReportFieldErrors = {};

  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const fieldName = issue.path[0];
      if (
        typeof fieldName === 'string' &&
        !(fieldName in fieldErrors)
      ) {
        fieldErrors[fieldName as keyof ReportFieldErrors] = issue.message;
      }
    }

    return {
      error:
        parsed.error.issues[0]?.message ??
        'Periksa kembali isian laporan Anda.',
      fieldErrors,
      submittedCode: null,
    };
  }

  const photoEntry = formData.get('photo');
  const hasPhoto =
    photoEntry instanceof File &&
    (photoEntry.size > 0 || photoEntry.name.trim() !== '');

  let uploadedPhotoPath: string | null = null;
  const adminClient = hasPhoto ? createAdminClient() : null;

  if (hasPhoto && photoEntry instanceof File && adminClient) {
    const metaError = validatePhotoMeta(photoEntry);
    if (metaError) {
      return {
        error: metaError,
        fieldErrors: { photo: metaError },
        submittedCode: null,
      };
    }

    const arrayBuffer = await photoEntry.arrayBuffer();
    if (arrayBuffer.byteLength > MAX_PHOTO_BYTES) {
      const sizeMessage =
        'Foto terlalu besar (maksimal 4 MB), coba foto lain.';
      return {
        error: sizeMessage,
        fieldErrors: { photo: sizeMessage },
        submittedCode: null,
      };
    }

    const bytes = new Uint8Array(arrayBuffer);
    const detectedMime = detectImageMime(bytes);
    if (!detectedMime) {
      const mimeMessage =
        'Format foto tidak valid. Gunakan foto JPG, PNG, atau WebP.';
      return {
        error: mimeMessage,
        fieldErrors: { photo: mimeMessage },
        submittedCode: null,
      };
    }

    const extension = PHOTO_EXTENSION_BY_MIME[detectedMime];
    const folderUuid = randomUUID();
    const randomSuffix = randomBytes(8).toString('hex');
    const storagePath = `tickets/${folderUuid}/${randomSuffix}.${extension}`;

    const { error: uploadError } = await adminClient.storage
      .from('ticket-photos')
      .upload(storagePath, bytes, {
        contentType: detectedMime,
        upsert: false,
      });

    if (uploadError) {
      return {
        error: 'Gagal mengunggah foto. Silakan coba lagi atau kirim tanpa foto.',
        fieldErrors: {},
        submittedCode: null,
      };
    }

    uploadedPhotoPath = storagePath;
  }

  const supabase = await createClient();
  const { data: ticketCode, error: rpcError } = await supabase.rpc(
    'create_ticket',
    {
      p_category_id: parsed.data.categoryId,
      p_description: parsed.data.description,
      p_location_hint: parsed.data.locationHint,
      p_reporter_name: parsed.data.reporterName,
      p_reporter_phone: parsed.data.reporterPhone,
      p_photo_path: uploadedPhotoPath,
    },
  );

  if (rpcError || typeof ticketCode !== 'string' || ticketCode.length === 0) {
    if (uploadedPhotoPath && adminClient) {
      // Remove orphan photo if ticket creation failed.
      await adminClient.storage
        .from('ticket-photos')
        .remove([uploadedPhotoPath]);
    }

    const message = rpcError?.message ?? '';
    const friendlyError = message.toLowerCase().includes('category')
      ? 'Kategori laporan tidak tersedia. Muat ulang halaman lalu coba lagi.'
      : 'Laporan belum berhasil dikirim. Silakan periksa isian Anda lalu coba lagi.';

    return {
      error: friendlyError,
      fieldErrors: {},
      submittedCode: null,
    };
  }

  return {
    error: null,
    fieldErrors: {},
    submittedCode: ticketCode,
  };
}
