import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { AdminLoginForm } from '@/components/AdminLoginForm';
import { getAdminAuth } from '@/lib/supabase/auth';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Admin sign in',
  description: 'Sign in to manage and review DeenAthar content.',
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  const auth = await getAdminAuth();

  if (auth.configured && auth.userId) {
    redirect('/admin');
  }

  return (
    <section className="page-section">
      <div className="container">
        <div className="card admin-login-card">
          <span className="badge">Protected area</span>
          <h1 className="page-title">Admin sign in</h1>

          {!auth.configured ? (
            <>
              <p className="muted-note">
                Supabase is not configured yet. Add{' '}
                <code>NEXT_PUBLIC_SUPABASE_URL</code> and{' '}
                <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to{' '}
                <code>.env.local</code> (see <code>.env.example</code>), then
                apply the SQL migrations in <code>supabase/migrations/</code>.
              </p>
              <div className="placeholder-actions">
                <Link href="/" className="btn btn-secondary">
                  Back to home
                </Link>
              </div>
            </>
          ) : (
            <>
              <p className="muted-note">
                Sign in with your Supabase Auth admin account to add, review,
                and publish du&apos;as.
              </p>
              <AdminLoginForm />
            </>
          )}
        </div>
      </div>
    </section>
  );
}
