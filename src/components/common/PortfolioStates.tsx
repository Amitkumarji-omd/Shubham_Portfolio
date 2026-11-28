import { AlertTriangle, Database, Mic2, RefreshCw } from 'lucide-react';
import { Button } from './Button';

export function PortfolioLoadingSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading portfolio"
      className="min-h-screen bg-charcoal text-ivory"
    >
      <div className="border-b border-borderSubtle px-4 py-4 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <div className="h-9 w-48 animate-pulse rounded-lg bg-surface" />
          <div className="hidden h-9 w-72 animate-pulse rounded-full bg-surface md:block" />
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <div className="h-7 w-44 animate-pulse rounded-full bg-surface" />
            <div className="h-14 w-full animate-pulse rounded-2xl bg-surface sm:h-20" />
            <div className="h-14 w-4/5 animate-pulse rounded-2xl bg-surface" />
            <div className="h-6 w-2/3 animate-pulse rounded-xl bg-surface" />
            <div className="flex flex-col gap-3 pt-4 sm:flex-row">
              <div className="h-12 w-full animate-pulse rounded-full bg-surface sm:w-44" />
              <div className="h-12 w-full animate-pulse rounded-full bg-surface sm:w-44" />
            </div>
          </div>
          <div className="lg:col-span-5">
            <div className="aspect-[4/5] w-full animate-pulse rounded-3xl border border-borderSubtle bg-surface" />
          </div>
        </div>
      </div>
    </div>
  );
}

interface PortfolioErrorStateProps {
  message: string;
  isConfigured: boolean;
  onRetry: () => void;
}

export function PortfolioErrorState({
  message,
  isConfigured,
  onRetry,
}: PortfolioErrorStateProps) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-charcoal px-4 text-ivory">
      <div className="w-full max-w-lg rounded-3xl border border-borderSubtle bg-surface p-6 text-center shadow-card sm:p-8">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-accent/15 text-accent">
          {isConfigured ? (
            <AlertTriangle className="h-6 w-6" aria-hidden="true" />
          ) : (
            <Database className="h-6 w-6" aria-hidden="true" />
          )}
        </div>
        <h1 className="mt-4 font-display text-2xl font-bold text-ivory">
          {isConfigured
            ? 'Unable to Load Portfolio'
            : 'Database Connection Needed'}
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-muted">{message}</p>

        {!isConfigured ? (
          <div className="mt-5 rounded-2xl border border-borderSubtle bg-charcoal p-4 text-left text-xs leading-relaxed text-muted">
            <p className="font-semibold text-ivory">Setup steps:</p>
            <ol className="mt-1.5 list-inside list-decimal space-y-1">
              <li>
                Run the SQL scripts in <code>supabase/migrations/</code> in your
                Supabase SQL Editor.
              </li>
              <li>
                Copy <code>.env.example</code> to <code>.env</code> and set{' '}
                <code>VITE_SUPABASE_URL</code> and{' '}
                <code>VITE_SUPABASE_ANON_KEY</code>.
              </li>
            </ol>
          </div>
        ) : null}

        <div className="mt-6 flex justify-center">
          <Button type="button" onClick={onRetry}>
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>Retry Connection</span>
          </Button>
        </div>
      </div>
    </div>
  );
}

export function PortfolioEmptyState() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-charcoal px-4 text-ivory">
      <div className="w-full max-w-md rounded-3xl border border-borderSubtle bg-surface p-8 text-center shadow-card">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-accent/15 text-accent">
          <Mic2 className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="mt-4 font-display text-2xl font-bold text-ivory">
          Stage Is Being Set
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-muted">
          No published portfolio settings were found in the database yet. Seed
          initial data or publish site settings from the admin dashboard.
        </p>
      </div>
    </div>
  );
}
