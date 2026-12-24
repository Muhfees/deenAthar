export interface SupabasePublicConfig {
  url: string;
  anonKey: string;
}

/**
 * Reads only the public Supabase URL and anon key.
 * The service role key is never used in browser or Next.js public code.
 */
export function getSupabaseConfig(): SupabasePublicConfig | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (!url || !anonKey) {
    return null;
  }

  // Treat placeholder values from .env.example as unconfigured.
  if (
    url.includes('your-project-id.supabase.co') ||
    anonKey === 'your-public-anon-key'
  ) {
    return null;
  }

  try {
    new URL(url);
  } catch {
    return null;
  }

  return { url, anonKey };
}

export function isSupabaseConfigured(): boolean {
  return getSupabaseConfig() !== null;
}
