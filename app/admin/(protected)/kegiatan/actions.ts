'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/auth/admin';
import {
  deleteActivityPhoto,
  uploadActivityPhoto,
} from '@/lib/storage/activity-photo';
import { createClient } from '@/lib/supabase/server';
import { createActivitySchema } from '@/lib/validation';

export type ActivityFieldErrors = Partial<
  Record<
    | 'activityDate'
    | 'startTime'
    | 'endTime'
    | 'categoryId'
    | 'description'
    | 'photo',
    string
  >
>;

export type ActivityFormState = {
  error: string | null;
  fieldErrors: ActivityFieldErrors;
};

function getFormString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === 'string' ? value : '';
}

/**
 * Validates and saves a new neighborhood activity log entry for the authenticated
 * Kepling, including optional private photo upload to `activity-photos`.
 */
export async function createActivityAction(
  _prevState: ActivityFormState,
  formData: FormData,
): Promise<ActivityFormState> {
  const admin = await requireAdmin();

  const parsed = createActivitySchema.safeParse({
    activityDate: getFormString(formData, 'activityDate'),
    startTime: getFormString(formData, 'startTime'),
    endTime: getFormString(formData, 'endTime'),
    categoryId: getFormString(formData, 'categoryId'),
    description: getFormString(formData, 'description'),
  });

  if (!parsed.success) {
    const fieldErrors: ActivityFieldErrors = {};
    for (const issue of parsed.error.issues) {
      const fieldName = issue.path[0];
      if (typeof fieldName === 'string' && !(fieldName in fieldErrors)) {
        fieldErrors[fieldName as keyof ActivityFieldErrors] = issue.message;
      }
    }

    return {
      error:
        parsed.error.issues[0]?.message ??
        'Periksa kembali isian catatan kegiatan.',
      fieldErrors,
    };
  }

  const supabase = await createClient();

  const { data: categoryRow, error: categoryError } = await supabase
    .from('categories')
    .select('id')
    .eq('id', parsed.data.categoryId)
    .eq('kind', 'activity')
    .eq('active', true)
    .maybeSingle();

  if (categoryError || !categoryRow) {
    return {
      error:
        'Kategori kegiatan tidak tersedia. Muat ulang halaman lalu coba lagi.',
      fieldErrors: {
        categoryId: 'Kategori kegiatan tidak valid.',
      },
    };
  }

  const photoEntry = formData.get('photo');
  const hasPhoto =
    photoEntry instanceof File &&
    (photoEntry.size > 0 || photoEntry.name.trim() !== '');

  let uploadedPhotoPath: string | null = null;

  if (hasPhoto && photoEntry instanceof File) {
    const uploadResult = await uploadActivityPhoto(photoEntry);
    if (!uploadResult.ok) {
      return {
        error: uploadResult.error,
        fieldErrors: uploadResult.fieldError
          ? { photo: uploadResult.fieldError }
          : {},
      };
    }

    uploadedPhotoPath = uploadResult.path;
  }

  const { error: insertError } = await supabase.from('activities').insert({
    activity_date: parsed.data.activityDate,
    start_time: parsed.data.startTime,
    end_time: parsed.data.endTime,
    category_id: parsed.data.categoryId,
    description: parsed.data.description,
    photo_path: uploadedPhotoPath,
    is_demo: false,
    created_by: admin.userId,
  });

  if (insertError) {
    if (uploadedPhotoPath) {
      await deleteActivityPhoto(uploadedPhotoPath);
    }

    return {
      error:
        'Gagal menyimpan catatan kegiatan. Silakan periksa isian lalu coba lagi.',
      fieldErrors: {},
    };
  }

  revalidatePath('/admin');
  revalidatePath('/admin/kegiatan');

  const targetMonth = parsed.data.activityDate.slice(0, 7);
  // Keep redirect outside any try/catch so Next.js redirect control flow is never swallowed.
  redirect(`/admin/kegiatan?bulan=${targetMonth}&baru=1`);
}
