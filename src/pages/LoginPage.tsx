import { ArrowLeft, CheckCircle2, Eye, EyeOff, Info, Lock, Shield, X } from 'lucide-react';
import { motion } from 'motion/react';
import { FormEvent, useEffect, useState } from 'react';
import { CursorSpotlight } from '../components/CursorSpotlight';
import { MagneticButton } from '../components/MagneticButton';
import { ErrorFeedbackCard } from '../components/StateFeedback';
import { AmbientNetworkCanvas } from '../components/three/AmbientNetworkCanvas';
import { getRememberedEmail, loginUser, requestPasswordReset } from '../services/authApi';
import { FLASK_API_BASE_URL } from '../services/flaskApi';
import { AuthSession, PageId } from '../types/cyber';

interface LoginPageProps {
  redirectNotice?: string | null;
  onSuccess: (session: AuthSession) => void;
  onNavigate: (page: PageId) => void;
}

export function LoginPage({ redirectNotice, onSuccess, onNavigate }: LoginPageProps) {
  const remembered = getRememberedEmail();
  const [email, setEmail] = useState(remembered);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(Boolean(remembered));

  const [validationError, setValidationError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Forgot password modal state
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState(remembered);
  const [resetError, setResetError] = useState<string | null>(null);
  const [resetLoading, setResetLoading] = useState(false);
  const [resetSuccess, setResetSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (!forgotOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setForgotOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [forgotOpen]);

  const validate = (): string | null => {
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      return 'Enter a valid email address.';
    }
    if (password.length < 6) {
      return 'Password must be at least 6 characters.';
    }
    return null;
  };

  const submitLogin = async () => {
    const err = validate();
    if (err) {
      setValidationError(err);
      return;
    }

    setValidationError(null);
    setApiError(null);
    setLoading(true);

    try {
      const session = await loginUser({ email, password, rememberMe });
      setPassword('');
      onSuccess(session);
    } catch (e) {
      setApiError(e instanceof Error ? e.message : 'Unable to sign in. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void submitLogin();
  };

  const handleForgotSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = resetEmail.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setResetError('Enter a valid email address to request a reset link.');
      return;
    }
    setResetError(null);
    setResetLoading(true);
    setResetSuccess(null);
    try {
      const msg = await requestPasswordReset(trimmed);
      setResetSuccess(msg);
    } catch (err) {
      setResetError(err instanceof Error ? err.message : 'Reset request failed.');
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <div className="min-h-screen cyber-canvas-bg text-slate-100 flex flex-col relative">
      <CursorSpotlight />
      <AmbientNetworkCanvas className="fixed inset-0 w-full h-full opacity-55" nodeCount={26} />

      <header className="relative z-20 border-b border-slate-800/80 bg-[#050812]/85">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => onNavigate('landing')}
            className="flex items-center gap-2.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Shield className="w-5 h-5 text-cyan-400" aria-hidden="true" />
            <span className="font-display text-lg font-bold tracking-tight text-white">
              CyberShield
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('landing')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            Back to Home
          </button>
        </div>
      </header>

      <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-10">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-md space-y-5"
        >
          {redirectNotice && (
            <div className="glass-panel rounded-xl px-4 py-3 flex items-start gap-2.5 text-xs text-cyan-200 border-cyan-500/40">
              <Lock className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{redirectNotice}</span>
            </div>
          )}

          <div className="glass-panel rounded-2xl p-6 sm:p-8 space-y-6 glow-border">
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-cyan-400">
                Account Access · {FLASK_API_BASE_URL ? 'Flask REST Session' : 'Frontend Preview Mode'}
              </p>
              <h1 className="font-display text-2xl font-bold text-white tracking-tight">
                Sign in to CyberShield
              </h1>
              <p className="text-sm text-slate-400">
                Access your security dashboard, threat analyzers, and scan history.
              </p>
            </div>

            {!FLASK_API_BASE_URL && (
              <div className="rounded-lg bg-[#050812]/80 border border-slate-800 px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-slate-300">
                <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  Backend pending: Signing in starts a <strong>Frontend Preview Session</strong> (no passwords are stored in <code className="text-cyan-300">localStorage</code>; real credential verification runs on Flask).
                </span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="login-email" className="block text-sm font-medium text-slate-200">
                  Email address
                </label>
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (validationError) setValidationError(null);
                  }}
                  placeholder="analyst@cybershield.org"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#050812] border border-slate-700 focus:border-cyan-400 text-sm text-slate-100 placeholder:text-slate-500"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="login-password" className="block text-sm font-medium text-slate-200">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setResetEmail(email);
                      setResetError(null);
                      setResetSuccess(null);
                      setForgotOpen(true);
                    }}
                    className="text-xs text-cyan-400 hover:text-cyan-300 cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (validationError) setValidationError(null);
                    }}
                    placeholder="Enter your password"
                    className="w-full pl-3.5 pr-11 py-2.5 rounded-lg bg-[#050812] border border-slate-700 focus:border-cyan-400 text-sm text-slate-100 placeholder:text-slate-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded text-slate-400 hover:text-white cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {validationError && (
                <p className="text-xs text-rose-400" role="alert">
                  {validationError}
                </p>
              )}

              <div className="flex items-center justify-between pt-1">
                <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded border-slate-700 bg-slate-900 text-cyan-500"
                  />
                  <span>Remember my email</span>
                </label>

                {!FLASK_API_BASE_URL && (
                  <button
                    type="button"
                    onClick={() => {
                      setEmail('alex.mercer@cybershield.demo');
                      setPassword('PreviewPass#2026');
                      setValidationError(null);
                    }}
                    className="text-xs text-slate-400 hover:text-cyan-300 cursor-pointer"
                  >
                    Fill preview sample
                  </button>
                )}
              </div>

              {apiError && (
                <ErrorFeedbackCard
                  title="Sign-In Failed"
                  message={apiError}
                  retryLabel="Try Again"
                  onRetry={() => void submitLogin()}
                  onDismiss={() => setApiError(null)}
                />
              )}

              <MagneticButton
                type="submit"
                variant="primary"
                disabled={loading}
                className="w-full py-2.5 px-4 text-sm font-semibold"
              >
                {loading ? 'Signing in...' : 'Sign In'}
              </MagneticButton>
            </form>

            <div className="pt-4 border-t border-slate-800/80 text-center text-xs text-slate-400">
              New to CyberShield?{' '}
              <button
                type="button"
                onClick={() => onNavigate('register')}
                className="text-cyan-400 hover:text-cyan-300 font-medium cursor-pointer"
              >
                Create an account
              </button>
            </div>
          </div>
        </motion.div>
      </main>

      {/* Forgot Password Modal */}
      {forgotOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80"
          role="dialog"
          aria-modal="true"
          aria-labelledby="forgot-title"
        >
          <div className="glass-panel rounded-xl max-w-md w-full p-6 space-y-4 glow-border">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id="forgot-title" className="font-display text-lg font-semibold text-white">
                  Reset Password
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Enter your account email to request a password reset link via the Flask auth endpoint.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setForgotOpen(false)}
                className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
                aria-label="Close password reset dialog"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleForgotSubmit} noValidate className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="reset-email" className="block text-xs font-medium text-slate-300">
                  Email address
                </label>
                <input
                  id="reset-email"
                  type="email"
                  value={resetEmail}
                  onChange={(e) => {
                    setResetEmail(e.target.value);
                    if (resetError) setResetError(null);
                  }}
                  placeholder="name@example.com"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#050812] border border-slate-700 focus:border-cyan-400 text-sm text-slate-100"
                />
                {resetError && <p className="text-xs text-rose-400">{resetError}</p>}
              </div>

              {resetSuccess && (
                <div className="p-3 rounded-lg bg-emerald-950/30 border border-emerald-500/40 text-xs text-emerald-300 flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{resetSuccess}</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setForgotOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-700 text-xs font-medium text-slate-300 hover:bg-slate-800 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={resetLoading}
                  className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white text-xs font-semibold cursor-pointer"
                >
                  {resetLoading ? 'Sending...' : 'Send Reset Link'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
