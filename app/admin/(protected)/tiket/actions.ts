'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/auth/admin';
import {
  deleteTicketPhoto,
  uploadTicketPhoto,
} from '@/lib/storage/ticket-photo';
import { createClient } from '@/lib/supabase/server';
import {
  reportTicketSchema,
  updateTicketStatusSchema,
} from '@/lib/validation';

export type AssistedTicketFieldErrors = Partial<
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

export type AssistedTicketFormState = {
  error: string | null;
  fieldErrors: AssistedTicketFieldErrors;
};

export type UpdateStatusFieldErrors = Partial<
  Record<'status' | 'note', string>
>;

export type UpdateStatusFormState = {
  error: string | null;
  successMessage: string | null;
  fieldErrors: UpdateStatusFieldErrors;
};

function getFormString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === 'string' ? value : '';
}

/**
 * Updates a ticket's status (`received` / `in_progress` / `done`), manages
 * `resolved_at`, and records a `ticket_events` audit entry with optional internal note.
 */
export async function updateTicketStatusAction(
  _prevState: UpdateStatusFormState,
  formData: FormData,
): Promise<UpdateStatusFormState> {
  const admin = await requireAdmin();

  const parsed = updateTicketStatusSchema.safeParse({
    ticketId: getFormString(formData, 'ticketId'),
    status: getFormString(formData, 'status'),
    note: getFormString(formData, 'note'),
  });

  if (!parsed.success) {
    const fieldErrors: UpdateStatusFieldErrors = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0];
      if (
        (key === 'status' || key === 'note') &&
        !(key in fieldErrors)
      ) {
        fieldErrors[key] = issue.message;
      }
    }

    return {
      error:
        parsed.error.issues[0]?.message ??
        'Periksa kembali pilihan status atau catatan internal.',
      successMessage: null,
      fieldErrors,
    };
  }

  const supabase = await createClient();

  const { data: currentTicket, error: fetchError } = await supabase
    .from('tickets')
    .select('id, code, status')
    .eq('id', parsed.data.ticketId)
    .maybeSingle();

  if (fetchError || !currentTicket) {
    return {
      error: 'Tiket tidak ditemukan atau gagal dimuat.',
      successMessage: null,
      fieldErrors: {},
    };
  }

  const nowIso = new Date().toISOString();
  const resolvedAt = parsed.data.status === 'done' ? nowIso : null;

  const { error: updateError } = await supabase
    .from('tickets')
    .update({
      status: parsed.data.status,
      updated_at: nowIso,
      resolved_at: resolvedAt,
    })
    .eq('id', currentTicket.id);

  if (updateError) {
    return {
      error: 'Gagal memperbarui status tiket. Silakan coba lagi.',
      successMessage: null,
      fieldErrors: {},
    };
  }

  const { error: eventError } = await supabase.from('ticket_events').insert({
    ticket_id: currentTicket.id,
    from_status: currentTicket.status,
    to_status: parsed.data.status,
    note: parsed.data.note,
    created_by: admin.userId,
  });

  if (eventError) {
    return {
      error:
        'Status tiket tersimpan, tetapi riwayat perubahan gagal dicatat. Muat ulang halaman ini.',
      successMessage: null,
      fieldErrors: {},
    };
  }

  revalidatePath('/admin');
  revalidatePath('/admin/tiket');
  revalidatePath(`/admin/tiket/${currentTicket.id}`);
  revalidatePath(`/status/${currentTicket.code}`);

  return {
    error: null,
    successMessage: 'Status tiket berhasil diperbarui.',
    fieldErrors: {},
  };
}

/**
 * Allows the authenticated Kepling to file a ticket on behalf of a resident
 * (`source = 'assisted'`) with optional client-compressed photo upload.
 */
export async function createAssistedTicketAction(
  _prevState: AssistedTicketFormState,
  formData: FormData,
): Promise<AssistedTicketFormState> {
  const admin = await requireAdmin();

  const parsed = reportTicketSchema.safeParse({
    categoryId: getFormString(formData, 'categoryId'),
    description: getFormString(formData, 'description'),
    locationHint: getFormString(formData, 'locationHint'),
    reporterName: getFormString(formData, 'reporterName'),
    reporterPhone: getFormString(formData, 'reporterPhone'),
  });

  if (!parsed.success) {
    const fieldErrors: AssistedTicketFieldErrors = {};
    for (const issue of parsed.error.issues) {
      const fieldName = issue.path[0];
      if (
        typeof fieldName === 'string' &&
        !(fieldName in fieldErrors)
      ) {
        fieldErrors[fieldName as keyof AssistedTicketFieldErrors] =
          issue.message;
      }
    }

    return {
      error:
        parsed.error.issues[0]?.message ??
        'Periksa kembali isian formulir tiket.',
      fieldErrors,
    };
  }

  const supabase = await createClient();

  const { data: categoryRow, error: categoryError } = await supabase
    .from('categories')
    .select('id')
    .eq('id', parsed.data.categoryId)
    .eq('kind', 'ticket')
    .eq('active', true)
    .maybeSingle();

  if (categoryError || !categoryRow) {
    return {
      error:
        'Kategori tiket tidak tersedia. Muat ulang halaman lalu coba lagi.',
      fieldErrors: {
        categoryId: 'Kategori tiket tidak valid.',
      },
    };
  }

  const photoEntry = formData.get('photo');
  const hasPhoto =
    photoEntry instanceof File &&
    (photoEntry.size > 0 || photoEntry.name.trim() !== '');

  let uploadedPhotoPath: string | null = null;

  if (hasPhoto && photoEntry instanceof File) {
    const uploadResult = await uploadTicketPhoto(photoEntry);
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

  let createdTicketId: string | null = null;

  for (let attempt = 0; attempt < 3; attempt += 1) {
    const { data: generatedCode, error: codeError } = await supabase.rpc(
      'generate_ticket_code',
    );

    if (
      codeError ||
      typeof generatedCode !== 'string' ||
      generatedCode.length === 0
    ) {
      if (uploadedPhotoPath) {
        await deleteTicketPhoto(uploadedPhotoPath);
      }
      return {
        error: 'Gagal membuat kode tiket unik. Silakan coba lagi.',
        fieldErrors: {},
      };
    }

    const { data: insertedTicket, error: insertError } = await supabase
      .from('tickets')
      .insert({
        code: generatedCode,
        category_id: parsed.data.categoryId,
        description: parsed.data.description,
        location_hint: parsed.data.locationHint,
        reporter_name: parsed.data.reporterName,
        reporter_phone: parsed.data.reporterPhone,
        photo_path: uploadedPhotoPath,
        status: 'received',
        source: 'assisted',
      })
      .select('id')
      .single();

    if (!insertError && insertedTicket) {
      createdTicketId = insertedTicket.id;
      break;
    }

    // Retry only if another request took the generated code simultaneously.
    if (insertError?.code !== '23505') {
      break;
    }
  }

  if (!createdTicketId) {
    if (uploadedPhotoPath) {
      await deleteTicketPhoto(uploadedPhotoPath);
    }

    return {
      error: 'Gagal menyimpan tiket baru. Silakan periksa isian lalu coba lagi.',
      fieldErrors: {},
    };
  }

  const { error: eventError } = await supabase.from('ticket_events').insert({
    ticket_id: createdTicketId,
    from_status: null,
    to_status: 'received',
    created_by: admin.userId,
  });

  if (eventError) {
    // Clean up ticket and uploaded photo so no ticket lacks an initial timeline event.
    await supabase.from('tickets').delete().eq('id', createdTicketId);
    if (uploadedPhotoPath) {
      await deleteTicketPhoto(uploadedPhotoPath);
    }

    return {
      error: 'Gagal mencatat riwayat awal tiket. Silakan coba lagi.',
      fieldErrors: {},
    };
  }

  revalidatePath('/admin');
  revalidatePath('/admin/tiket');

  // Keep redirect outside any try/catch so Next.js redirect control flow is never swallowed.
  redirect('/admin/tiket/' + createdTicketId + '?baru=1');
}
