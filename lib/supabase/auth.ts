import { createSupabaseServerClient } from './server';

export interface AdminAuthResult {
  configured: boolean;
  userId: string | null;
  email: string | null;
  displayName: string | null;
  role: 'member' | 'reviewer' | 'admin' | null;
  isAdmin: boolean;
}

/**
 * Verifies the currently signed-in user on the server using supabase.auth.getUser()
 * and checks their role in public.profiles.
 */
export async function getAdminAuth(): Promise<AdminAuthResult> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      configured: false,
      userId: null,
      email: null,
      displayName: null,
      role: null,
      isAdmin: false,
    };
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      configured: true,
      userId: null,
      email: null,
      displayName: null,
      role: null,
      isAdmin: false,
    };
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('display_name, role')
    .eq('id', user.id)
    .maybeSingle();

  const role =
    profile?.role === 'admin' ||
    profile?.role === 'reviewer' ||
    profile?.role === 'member'
      ? profile.role
      : null;

  return {
    configured: true,
    userId: user.id,
    email: user.email ?? null,
    displayName: profile?.display_name ?? null,
    role,
    isAdmin: role === 'admin',
  };
}
