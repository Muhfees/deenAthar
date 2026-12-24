'use client';

import { useActionState } from 'react';
import { signInAdminAction } from '@/app/admin/actions';

export function AdminLoginForm() {
  const [state, formAction, pending] = useActionState(signInAdminAction, null);

  return (
    <form action={formAction} className="admin-form">
      <div className="field-group">
        <label htmlFor="admin-email" className="field-label">
          Admin email
        </label>
        <input
          id="admin-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          className="input-control"
        />
      </div>

      <div className="field-group">
        <label htmlFor="admin-password" className="field-label">
          Password
        </label>
        <input
          id="admin-password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="input-control"
        />
      </div>

      {state && !state.ok && (
        <p role="alert" className="location-status location-status-error">
          {state.message}
        </p>
      )}

      <button type="submit" className="btn btn-primary" disabled={pending}>
        {pending ? 'Signing in...' : 'Sign in to admin'}
      </button>
    </form>
  );
}
