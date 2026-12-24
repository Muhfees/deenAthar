'use client';

import Link from 'next/link';
import { useEffect } from 'react';

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    // Log error details only to the browser console during troubleshooting; never display internals to visitors.
    console.error('DeenAthar page error:', error);
  }, [error]);

  return (
    <section className="page-section">
      <div className="container">
        <div className="card placeholder-card" role="alert">
          <span className="badge">Something went wrong</span>
          <h1 className="page-title">Unable to display this page</h1>
          <p className="page-lead">
            A temporary problem interrupted this page. You can try loading it
            again or return to the homepage.
          </p>
          <div className="placeholder-actions">
            <button type="button" className="btn btn-primary" onClick={reset}>
              Try again
            </button>
            <Link href="/" className="btn btn-secondary">
              Back to home
            </Link>
            <Link href="/prayer-times" className="btn btn-secondary">
              Prayer times
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
