import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  Lock,
  Mail,
  Mic2,
} from 'lucide-react';
import { isSupabaseConfigured } from '../lib/supabase';
import { useAuth } from '../hooks/useAuth';
import {
  forgotPasswordSchema,
  loginSchema,
  resetPasswordSchema,
  type ForgotPasswordValues,
  type LoginFormValues,
  type ResetPasswordValues,
} from '../schemas/authSchema';
import {
  requestPasswordReset,
  signInWithEmailPassword,
  signOutOwner,
  updateOwnerPassword,
} from '../services/authService';
import { Button } from '../components/common/Button';

type AuthMode = 'login' | 'forgot' | 'recovery';

export function AdminLoginPage() {
  const navigate = useNavigate();
  const {
    user,
    isOwner,
    loading,
    isPasswordRecovery,
    clearPasswordRecovery,
    refreshAuth,
    enterLocalDevMode,
  } = useAuth();

  const [mode, setMode] = useState<AuthMode>('login');
  const [feedback, setFeedback] = useState<{
    type: 'error' | 'success';
    text: string;
  } | null>(null);

  useEffect(() => {
    if (isPasswordRecovery) {
      setMode('recovery');
    }
  }, [isPasswordRecovery]);

  useEffect(() => {
    if (!loading && user && isOwner && !isPasswordRecovery) {
      navigate('/admin/dashboard', { replace: true });
    }
  }, [loading, user, isOwner, isPasswordRecovery, navigate]);

  const loginForm = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const forgotForm = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  const recoveryForm = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: '', confirmPassword: '' },
  });

  const handleLogin = async (values: LoginFormValues) => {
    setFeedback(null);
    try {
      const { ownerProfile } = await signInWithEmailPassword(
        values.email,
        values.password
      );
      if (!ownerProfile) {
        await signOutOwner();
        setFeedback({
          type: 'error',
          text: 'This account is not registered as the portfolio owner.',
        });
        return;
      }
      await refreshAuth();
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to sign in.',
      });
    }
  };

  const handleForgotPassword = async (values: ForgotPasswordValues) => {
    setFeedback(null);
    try {
      await requestPasswordReset(values.email);
      setFeedback({
        type: 'success',
        text: 'If an owner account exists for that email, a password reset link has been sent.',
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'Unable to send password reset email.',
      });
    }
  };

  const handleUpdatePassword = async (values: ResetPasswordValues) => {
    setFeedback(null);
    try {
      await updateOwnerPassword(values.password);
      clearPasswordRecovery();
      await refreshAuth();
      setFeedback({
        type: 'success',
        text: 'Password updated successfully. Redirecting to dashboard...',
      });
      setTimeout(() => navigate('/admin/dashboard', { replace: true }), 1000);
    } catch (err) {
      setFeedback({
        type: 'error',
        text:
          err instanceof Error ? err.message : 'Unable to update password.',
      });
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-charcoal px-4 py-10 text-ivory">
      <div className="mx-auto w-full max-w-md">
        <Link
          to="/"
          className="mb-6 inline-flex min-h-[40px] items-center gap-2 text-sm text-muted transition hover:text-accent"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Public Portfolio</span>
        </Link>

        <div className="rounded-3xl border border-borderSubtle bg-surface p-6 shadow-card sm:p-8">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-accent/15 text-accent">
              <Mic2 className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-accent">
                Private Studio
              </p>
              <h1 className="font-display text-2xl font-bold text-ivory">
                {mode === 'login' && 'Owner Sign In'}
                {mode === 'forgot' && 'Reset Password'}
                {mode === 'recovery' && 'Set New Password'}
              </h1>
            </div>
          </div>

          {!isSupabaseConfigured ? (
            <div className="mt-6 rounded-2xl border border-accent/40 bg-accent/10 p-4 text-sm text-ivory">
              Supabase environment variables (<code>VITE_SUPABASE_URL</code> and{' '}
              <code>VITE_SUPABASE_ANON_KEY</code>) must be configured before
              owner authentication can run.
            </div>
          ) : null}

          {feedback ? (
            <div
              role={feedback.type === 'error' ? 'alert' : 'status'}
              className={`mt-5 flex items-start gap-2.5 rounded-2xl border p-3.5 text-sm ${
                feedback.type === 'error'
                  ? 'border-red-500/40 bg-red-500/10 text-red-200'
                  : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
              }`}
            >
              {feedback.type === 'error' ? (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
              ) : (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              )}
              <span>{feedback.text}</span>
            </div>
          ) : null}

          {mode === 'login' ? (
            <form
              onSubmit={loginForm.handleSubmit(handleLogin)}
              noValidate
              className="mt-6 space-y-4"
            >
              <div>
                <label
                  htmlFor="login-email"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted"
                >
                  Owner Email
                </label>
                <div className="relative">
                  <Mail
                    className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-muted"
                    aria-hidden="true"
                  />
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    placeholder="shubham...@gmail.com"
                    {...loginForm.register('email')}
                    className="min-h-[44px] w-full rounded-xl border border-borderSubtle bg-charcoal pl-10 pr-4 text-sm text-ivory placeholder:text-muted/60 focus:border-accent focus:outline-none"
                  />
                </div>
                {loginForm.formState.errors.email ? (
                  <p className="mt-1 text-xs text-accent">
                    {loginForm.formState.errors.email.message}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock
                    className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-muted"
                    aria-hidden="true"
                  />
                  <input
                    id="login-password"
                    type="password"
                    autoComplete="current-password"
                    placeholder="••••••••"
                    {...loginForm.register('password')}
                    className="min-h-[44px] w-full rounded-xl border border-borderSubtle bg-charcoal pl-10 pr-4 text-sm text-ivory placeholder:text-muted/60 focus:border-accent focus:outline-none"
                  />
                </div>
                {loginForm.formState.errors.password ? (
                  <p className="mt-1 text-xs text-accent">
                    {loginForm.formState.errors.password.message}
                  </p>
                ) : null}
              </div>

              <div className="flex items-center justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setFeedback(null);
                    setMode('forgot');
                  }}
                  className="text-xs font-medium text-muted transition hover:text-accent"
                >
                  Forgot password?
                </button>
              </div>

              {!isSupabaseConfigured ? (
                <div className="space-y-2 rounded-2xl border border-accent/40 bg-accent/10 p-4 text-center">
                  <p className="text-xs font-semibold text-ivory">
                    Local Preview Mode
                  </p>
                  <p className="text-[11px] text-muted">
                    Explore the dashboard and review your received booking inquiries instantly.
                  </p>
                  <Button
                    type="button"
                    onClick={() => {
                      enterLocalDevMode();
                      navigate('/admin/dashboard', { replace: true });
                    }}
                    className="w-full justify-center"
                  >
                    <span>Open Dashboard &amp; View Inquiries</span>
                  </Button>
                </div>
              ) : null}

              <Button
                type="submit"
                disabled={!isSupabaseConfigured || loginForm.formState.isSubmitting}
                className="w-full"
              >
                <KeyRound className="h-4 w-4" aria-hidden="true" />
                <span>
                  {loginForm.formState.isSubmitting
                    ? 'Signing In...'
                    : 'Sign In to Dashboard'}
                </span>
              </Button>
            </form>
          ) : null}

          {mode === 'forgot' ? (
            <form
              onSubmit={forgotForm.handleSubmit(handleForgotPassword)}
              noValidate
              className="mt-6 space-y-4"
            >
              <p className="text-sm text-muted">
                Enter your registered owner email to receive a password reset
                link.
              </p>
              <div>
                <label
                  htmlFor="forgot-email"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted"
                >
                  Owner Email
                </label>
                <input
                  id="forgot-email"
                  type="email"
                  autoComplete="email"
                  placeholder="shubham...@gmail.com"
                  {...forgotForm.register('email')}
                  className="min-h-[44px] w-full rounded-xl border border-borderSubtle bg-charcoal px-4 text-sm text-ivory placeholder:text-muted/60 focus:border-accent focus:outline-none"
                />
                {forgotForm.formState.errors.email ? (
                  <p className="mt-1 text-xs text-accent">
                    {forgotForm.formState.errors.email.message}
                  </p>
                ) : null}
              </div>

              <Button
                type="submit"
                disabled={
                  !isSupabaseConfigured || forgotForm.formState.isSubmitting
                }
                className="w-full"
              >
                {forgotForm.formState.isSubmitting
                  ? 'Sending Link...'
                  : 'Send Password Reset Link'}
              </Button>

              <button
                type="button"
                onClick={() => {
                  setFeedback(null);
                  setMode('login');
                }}
                className="block w-full pt-1 text-center text-xs font-medium text-muted hover:text-ivory"
              >
                Back to Sign In
              </button>
            </form>
          ) : null}

          {mode === 'recovery' ? (
            <form
              onSubmit={recoveryForm.handleSubmit(handleUpdatePassword)}
              noValidate
              className="mt-6 space-y-4"
            >
              <div>
                <label
                  htmlFor="new-password"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted"
                >
                  New Password
                </label>
                <input
                  id="new-password"
                  type="password"
                  autoComplete="new-password"
                  {...recoveryForm.register('password')}
                  className="min-h-[44px] w-full rounded-xl border border-borderSubtle bg-charcoal px-4 text-sm text-ivory focus:border-accent focus:outline-none"
                />
                {recoveryForm.formState.errors.password ? (
                  <p className="mt-1 text-xs text-accent">
                    {recoveryForm.formState.errors.password.message}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="confirm-password"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted"
                >
                  Confirm Password
                </label>
                <input
                  id="confirm-password"
                  type="password"
                  autoComplete="new-password"
                  {...recoveryForm.register('confirmPassword')}
                  className="min-h-[44px] w-full rounded-xl border border-borderSubtle bg-charcoal px-4 text-sm text-ivory focus:border-accent focus:outline-none"
                />
                {recoveryForm.formState.errors.confirmPassword ? (
                  <p className="mt-1 text-xs text-accent">
                    {recoveryForm.formState.errors.confirmPassword.message}
                  </p>
                ) : null}
              </div>

              <Button
                type="submit"
                disabled={recoveryForm.formState.isSubmitting}
                className="w-full"
              >
                {recoveryForm.formState.isSubmitting
                  ? 'Updating...'
                  : 'Save New Password'}
              </Button>
            </form>
          ) : null}
        </div>
      </div>
    </div>
  );
}
