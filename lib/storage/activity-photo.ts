import 'server-only';
import {
  createPrivatePhotoSignedUrl,
  deletePrivatePhoto,
  uploadPrivatePhoto,
  type UploadPrivatePhotoResult,
} from '@/lib/storage/private-photo';

const ACTIVITY_PHOTOS_BUCKET = 'activity-photos';
const SIGNED_URL_TTL_SECONDS = 300; // 5 minutes short-lived URL

export type UploadActivityPhotoResult = UploadPrivatePhotoResult;

/**
 * Validates photo metadata and magic bytes, then uploads to the private
 * `activity-photos` bucket using the server-only service-role client (I5).
 */
export async function uploadActivityPhoto(
  file: File,
): Promise<UploadActivityPhotoResult> {
  return uploadPrivatePhoto(file, {
    bucket: ACTIVITY_PHOTOS_BUCKET,
    prefix: 'activities',
  });
}

/**
 * Best-effort cleanup for orphaned activity photos when DB insert fails.
 */
export async function deleteActivityPhoto(path: string): Promise<void> {
  await deletePrivatePhoto(ACTIVITY_PHOTOS_BUCKET, path);
}

/**
 * Creates a short-lived Signed URL for viewing a private activity photo.
 * Must only be called on the server after `requireAdmin()` succeeds (I5).
 */
export async function createActivityPhotoSignedUrl(
  path: string,
): Promise<string | null> {
  return createPrivatePhotoSignedUrl(
    ACTIVITY_PHOTOS_BUCKET,
    path,
    SIGNED_URL_TTL_SECONDS,
  );
}
