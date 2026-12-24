import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { signOutAdminAction } from '@/app/admin/actions';
import { AdminWorkspace } from '@/components/AdminWorkspace';
import {
  getAdminDashboardData,
  getTodayDateIsoInSriLanka,
} from '@/lib/duas-queries';
import { getAdminAuth } from '@/lib/supabase/auth';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Admin — Du\'as review',
  description: 'Protected editorial dashboard for DeenAthar administrators.',
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const auth = await getAdminAuth();

  if (!auth.configured) {
    return (
      <section className="page-section">
        <div className="container">
          <div className="card admin-login-card">
            <span className="badge">Setup required</span>
            <h1 className="page-title">Admin area</h1>
            <p className="muted-note">
              Supabase environment variables are not set yet. Copy{' '}
              <code>.env.example</code> to <code>.env.local</code>, add your
              Supabase URL and public anon key, apply the migrations in{' '}
              <code>supabase/migrations/</code>, and promote your user to{' '}
              <code>role = &apos;admin&apos;</code> in <code>public.profiles</code>.
            </p>
            <div className="placeholder-actions">
              <Link href="/duas" className="btn btn-secondary">
                View public du&apos;as page
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (!auth.userId) {
    redirect('/admin/login');
  }

  if (!auth.isAdmin) {
    return (
      <section className="page-section">
        <div className="container">
          <div className="card admin-login-card" role="alert">
            <span className="badge">Access denied</span>
            <h1 className="page-title">Administrator role required</h1>
            <p className="muted-note">
              You are signed in as <strong>{auth.email ?? 'an account'}</strong>{' '}
              with role <code>{auth.role ?? 'member'}</code>. Only administrators
              can add, review, or publish du&apos;as.
            </p>
            <form action={signOutAdminAction} className="placeholder-actions">
              <button type="submit" className="btn btn-primary">
                Sign out
              </button>
              <Link href="/" className="btn btn-secondary">
                Back to home
              </Link>
            </form>
          </div>
        </div>
      </section>
    );
  }

  const data = await getAdminDashboardData();
  const todayIso = getTodayDateIsoInSriLanka();

  return (
    <section className="page-section">
      <div className="container">
        <AdminWorkspace
          data={data}
          adminEmail={auth.email ?? 'Admin'}
          todayIso={todayIso}
        />
      </div>
    </section>
  );
}
