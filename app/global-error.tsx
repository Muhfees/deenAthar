'use client';

interface GlobalErrorProps {
  reset: () => void;
}

export default function GlobalError({ reset }: GlobalErrorProps) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px',
          backgroundColor: '#E9EDF8',
          color: '#1B2350',
          fontFamily: 'system-ui, -apple-system, sans-serif',
        }}
      >
        <main
          style={{
            maxWidth: '520px',
            width: '100%',
            backgroundColor: '#FFFFFF',
            border: '1px solid #CDD5F0',
            borderRadius: '20px',
            padding: '28px',
          }}
        >
          <h1 style={{ marginTop: 0, fontSize: '1.75rem' }}>
            DeenAthar hit an unexpected error
          </h1>
          <p style={{ color: '#434D7C', lineHeight: 1.6 }}>
            Please refresh the page or try again. Your browser-saved prayer
            settings, Tasbih count, and Quran bookmarks are not affected.
          </p>
          <button
            type="button"
            onClick={reset}
            style={{
              minHeight: '44px',
              padding: '10px 20px',
              borderRadius: '999px',
              border: 'none',
              backgroundColor: '#F4B740',
              color: '#1B2350',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
