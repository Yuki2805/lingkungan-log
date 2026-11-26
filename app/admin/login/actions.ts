'use server';

import { redirect } from 'next/navigation';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';

export type LoginState = {
  error: string | null;
};

const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Email wajib diisi.')
    .email('Masukkan alamat email yang valid.'),
  password: z.string().min(1, 'Kata sandi wajib diisi.'),
});

/**
 * Authenticates the neighborhood head (admin) with Supabase Auth and
 * verifies membership in the `admins` table before allowing access.
 */
export async function loginAction(
  _prevState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const parsed = loginSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
  });

  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return {
      error: firstIssue?.message ?? 'Periksa kembali email dan kata sandi Anda.',
    };
  }

  const supabase = await createClient();

  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error || !data.user) {
    return {
      error: 'Email atau kata sandi salah.',
    };
  }

  const { data: adminRow, error: adminError } = await supabase
    .from('admins')
    .select('user_id')
    .eq('user_id', data.user.id)
    .maybeSingle();

  if (adminError) {
    await supabase.auth.signOut();
    return {
      error: 'Gagal memverifikasi status admin. Coba lagi nanti.',
    };
  }

  if (!adminRow) {
    await supabase.auth.signOut();
    return {
      error: 'Akun ini tidak terdaftar sebagai admin.',
    };
  }

  redirect('/admin');
}
