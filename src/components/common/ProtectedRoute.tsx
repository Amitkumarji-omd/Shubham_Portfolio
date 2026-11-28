import type { ReactNode } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { LogOut, ShieldAlert } from 'lucide-react';
import { isSupabaseConfigured } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';
import { Button } from './Button';

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { session, user, isOwner, loading, signOut } = useAuth();
  const location = useLocation();

  if (!isSupabaseConfigured) {
    // In local dev preview mode, grant instant access so owner can inspect inquiries and editors
    return <>{children}</>;
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-charcoal px-4 text-ivory">
        <div className="flex flex-col items-center gap-3">
          <div className="h-9 w-9 animate-spin rounded-full border-2 border-accent border-t-transparent" />
          <p className="text-sm text-muted">Verifying owner access...</p>
        </div>
      </div>
    );
  }

  if (!session || !user) {
    return (
      <Navigate
        to="/admin/login"
        replace
        state={{ from: location.pathname }}
      />
    );
  }

  if (!isOwner) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-charcoal px-4 text-ivory">
        <div className="w-full max-w-md rounded-3xl border border-borderSubtle bg-surface p-6 text-center shadow-card sm:p-8">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-red-500/15 text-red-400">
            <ShieldAlert className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="mt-4 font-display text-2xl font-bold text-ivory">
            Owner Access Required
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-muted">
            Signed in as <span className="text-ivory">{user.email}</span>, but
            this account is not authorized as the portfolio owner.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Button type="button" variant="secondary" onClick={() => void signOut()}>
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>Sign Out</span>
            </Button>
            <Link
              to="/"
              className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-borderSubtle bg-charcoal px-5 py-2.5 text-sm font-medium text-ivory transition hover:border-accent"
            >
              Back to Site
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
