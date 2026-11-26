import 'server-only';
import { cache } from 'react';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export type AdminSession = {
  userId: string;
  email: string | null;
  displayName: string;
};

/**
 * Verifies the current Supabase Auth user and confirms they exist in `admins`.
 * Uses the user's own session so RLS (`is_admin()`) enforces access (I4, I5).
 */
export const getAdminSession = cache(async (): Promise<AdminSession | null> => {
  // Opt out of Next.js 16 cacheComponents prerendering before Supabase Auth reads Date.now().
  await connection();
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return null;
  }

  const { data: adminRow, error: adminError } = await supabase
    .from('admins')
    .select('user_id, display_name')
    .eq('user_id', user.id)
    .maybeSingle();

  if (adminError || !adminRow) {
    return null;
  }

  return {
    userId: adminRow.user_id,
    email: user.email ?? null,
    displayName: adminRow.display_name,
  };
});

/**
 * Enforces admin authentication on server routes/layouts/actions.
 * Redirects unauthenticated or non-admin users to /admin/login.
 */
export async function requireAdmin(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) {
    redirect('/admin/login');
  }
  return session;
}
