import 'server-only';
import {
  createPrivatePhotoSignedUrl,
  deletePrivatePhoto,
  uploadPrivatePhoto,
  type UploadPrivatePhotoResult,
} from '@/lib/storage/private-photo';

const TICKET_PHOTOS_BUCKET = 'ticket-photos';
const SIGNED_URL_TTL_SECONDS = 300; // 5 minutes short-lived URL

export type UploadTicketPhotoResult = UploadPrivatePhotoResult;

/**
 * Validates photo metadata and magic bytes, then uploads to the private
 * `ticket-photos` bucket using the server-only service-role client (I5).
 */
export async function uploadTicketPhoto(
  file: File,
): Promise<UploadTicketPhotoResult> {
  return uploadPrivatePhoto(file, {
    bucket: TICKET_PHOTOS_BUCKET,
    prefix: 'tickets',
  });
}

/**
 * Best-effort cleanup for orphaned ticket photos when DB insert fails.
 */
export async function deleteTicketPhoto(path: string): Promise<void> {
  await deletePrivatePhoto(TICKET_PHOTOS_BUCKET, path);
}

/**
 * Creates a short-lived Signed URL for viewing a private ticket photo.
 * Must only be called on the server after `requireAdmin()` succeeds (I5).
 */
export async function createTicketPhotoSignedUrl(
  path: string,
): Promise<string | null> {
  return createPrivatePhotoSignedUrl(
    TICKET_PHOTOS_BUCKET,
    path,
    SIGNED_URL_TTL_SECONDS,
  );
}
