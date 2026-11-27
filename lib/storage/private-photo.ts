import 'server-only';
import { randomBytes, randomUUID } from 'node:crypto';
import { createAdminClient } from '@/lib/supabase/admin';
import {
  type AllowedPhotoMimeType,
  MAX_PHOTO_BYTES,
  PHOTO_EXTENSION_BY_MIME,
  validatePhotoMeta,
} from '@/lib/validation';

const DEFAULT_SIGNED_URL_TTL_SECONDS = 300; // 5 minutes short-lived URL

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

export type UploadPrivatePhotoResult =
  | { ok: true; path: string }
  | { ok: false; error: string; fieldError?: string };

/**
 * Validates photo metadata and magic bytes, then uploads to a private Supabase
 * Storage bucket using the server-only service-role client (I5).
 */
export async function uploadPrivatePhoto(
  file: File,
  options: { bucket: string; prefix: string },
): Promise<UploadPrivatePhotoResult> {
  const metaError = validatePhotoMeta(file);
  if (metaError) {
    return { ok: false, error: metaError, fieldError: metaError };
  }

  const arrayBuffer = await file.arrayBuffer();
  if (arrayBuffer.byteLength > MAX_PHOTO_BYTES) {
    const message = 'Foto terlalu besar (maksimal 4 MB), coba foto lain.';
    return { ok: false, error: message, fieldError: message };
  }

  const bytes = new Uint8Array(arrayBuffer);
  const detectedMime = detectImageMime(bytes);
  if (!detectedMime) {
    const message =
      'Format foto tidak valid. Gunakan foto JPG, PNG, atau WebP.';
    return { ok: false, error: message, fieldError: message };
  }

  const extension = PHOTO_EXTENSION_BY_MIME[detectedMime];
  const storagePath = `${options.prefix}/${randomUUID()}/${randomBytes(8).toString('hex')}.${extension}`;

  const adminClient = createAdminClient();
  const { error: uploadError } = await adminClient.storage
    .from(options.bucket)
    .upload(storagePath, bytes, {
      contentType: detectedMime,
      upsert: false,
    });

  if (uploadError) {
    return {
      ok: false,
      error:
        'Gagal mengunggah foto. Silakan coba lagi atau simpan tanpa foto.',
    };
  }

  return { ok: true, path: storagePath };
}

/**
 * Best-effort cleanup for orphaned private storage photos when DB insert fails.
 */
export async function deletePrivatePhoto(
  bucket: string,
  path: string,
): Promise<void> {
  const adminClient = createAdminClient();
  await adminClient.storage.from(bucket).remove([path]);
}

/**
 * Creates a short-lived Signed URL for viewing a photo in a private bucket.
 * Must only be called on the server after `requireAdmin()` succeeds (I5).
 */
export async function createPrivatePhotoSignedUrl(
  bucket: string,
  path: string,
  ttlSeconds = DEFAULT_SIGNED_URL_TTL_SECONDS,
): Promise<string | null> {
  const adminClient = createAdminClient();
  const { data, error } = await adminClient.storage
    .from(bucket)
    .createSignedUrl(path, ttlSeconds);

  if (error || !data?.signedUrl) {
    return null;
  }

  return data.signedUrl;
}
