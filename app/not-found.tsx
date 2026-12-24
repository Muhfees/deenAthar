import Link from 'next/link';

export default function NotFoundPage() {
  return (
    <section className="page-section">
      <div className="container">
        <div className="card placeholder-card">
          <span className="badge">404 · Page not found</span>
          <h1 className="page-title">We couldn&apos;t find that page</h1>
          <p className="page-lead">
            The link may have moved or the address may have a typo. You can jump
            straight to any of the core tools below.
          </p>
          <div className="placeholder-actions">
            <Link href="/" className="btn btn-primary">
              Back to home
            </Link>
            <Link href="/prayer-times" className="btn btn-secondary">
              Prayer times
            </Link>
            <Link href="/quran" className="btn btn-secondary">
              Quran
            </Link>
            <Link href="/duas" className="btn btn-secondary">
              Du&apos;as
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
