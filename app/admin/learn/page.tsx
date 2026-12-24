import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { signOutAdminAction } from '@/app/admin/actions';
import { AdminLearnWorkspace } from '@/components/AdminLearnWorkspace';
import { getAdminLearnDashboardData } from '@/lib/learn-queries';
import { getAdminAuth } from '@/lib/supabase/auth';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Admin — Learn content review',
  description: 'Protected editorial dashboard for DeenAthar Learn sections.',
  robots: { index: false, follow: false },
};

export default async function AdminLearnPage() {
  const auth = await getAdminAuth();

  if (!auth.configured) {
    return (
      <section className="page-section">
        <div className="container">
          <div className="card admin-login-card">
            <span className="badge">Setup required</span>
            <h1 className="page-title">Admin — Learn content</h1>
            <p className="muted-note">
              Configure Supabase in <code>.env.local</code> and apply the Stage
              4 and Stage 6 migrations in <code>supabase/migrations/</code>.
            </p>
            <div className="placeholder-actions">
              <Link href="/admin" className="btn btn-secondary">
                Back to admin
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
              Only administrators can add, review, or publish Learn content.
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

  const data = await getAdminLearnDashboardData();

  return (
    <section className="page-section">
      <div className="container">
        <AdminLearnWorkspace
          items={data.items}
          sources={data.sources}
          reviewers={data.reviewers}
          adminEmail={auth.email ?? 'Admin'}
          loadError={data.error}
        />
      </div>
    </section>
  );
}
