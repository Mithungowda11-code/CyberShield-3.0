import { ArrowLeft, Eye, EyeOff, Info, Shield } from 'lucide-react';
import { motion } from 'motion/react';
import { FormEvent, useState } from 'react';
import { CursorSpotlight } from '../components/CursorSpotlight';
import { MagneticButton } from '../components/MagneticButton';
import { PasswordStrengthMeter } from '../components/PasswordStrengthMeter';
import { ErrorFeedbackCard } from '../components/StateFeedback';
import { AmbientNetworkCanvas } from '../components/three/AmbientNetworkCanvas';
import { evaluatePasswordStrength, registerUser } from '../services/authApi';
import { FLASK_API_BASE_URL } from '../services/flaskApi';
import { AuthSession, PageId } from '../types/cyber';

interface RegisterPageProps {
  onSuccess: (session: AuthSession) => void;
  onNavigate: (page: PageId) => void;
}

export function RegisterPage({ onSuccess, onNavigate }: RegisterPageProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [validationError, setValidationError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const validate = (): string | null => {
    if (fullName.trim().length < 2) {
      return 'Enter your full name (at least 2 characters).';
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return 'Enter a valid email address.';
    }
    const strength = evaluatePasswordStrength(password);
    if (password.length < 8 || strength.score < 2) {
      return 'Choose a stronger password (at least 8 characters with mixed character types).';
    }
    if (password !== confirmPassword) {
      return 'Passwords do not match.';
    }
    if (!acceptedTerms) {
      return 'Please accept the Cybersecurity Awareness Terms to create an account.';
    }
    return null;
  };

  const submitRegistration = async () => {
    const err = validate();
    if (err) {
      setValidationError(err);
      return;
    }

    setValidationError(null);
    setApiError(null);
    setLoading(true);

    try {
      const session = await registerUser({
        fullName,
        email,
        password,
        acceptedTerms
      });
      setPassword('');
      setConfirmPassword('');
      onSuccess(session);
    } catch (e) {
      setApiError(e instanceof Error ? e.message : 'Unable to create account.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void submitRegistration();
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
          className="w-full max-w-md"
        >
          <div className="glass-panel rounded-2xl p-6 sm:p-8 space-y-6 glow-border">
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-cyan-400">
                New Account · {FLASK_API_BASE_URL ? 'Flask SQLite Registration' : 'Frontend Preview Mode'}
              </p>
              <h1 className="font-display text-2xl font-bold text-white tracking-tight">
                Create your CyberShield account
              </h1>
              <p className="text-sm text-slate-400">
                Track threat scans, save completed playbooks, and benchmark quiz readiness.
              </p>
            </div>

            {!FLASK_API_BASE_URL && (
              <div className="rounded-lg bg-[#050812]/80 border border-slate-800 px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-slate-300">
                <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  Preview registration creates an unverified <strong>Frontend Preview Session</strong>. Passwords are validated in-memory and never written to browser storage.
                </span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="reg-name" className="block text-sm font-medium text-slate-200">
                  Full name
                </label>
                <input
                  id="reg-name"
                  type="text"
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    if (validationError) setValidationError(null);
                  }}
                  placeholder="Aarav Sharma"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#050812] border border-slate-700 focus:border-cyan-400 text-sm text-slate-100 placeholder:text-slate-500"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="reg-email" className="block text-sm font-medium text-slate-200">
                  Email address
                </label>
                <input
                  id="reg-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (validationError) setValidationError(null);
                  }}
                  placeholder="name@example.com"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#050812] border border-slate-700 focus:border-cyan-400 text-sm text-slate-100 placeholder:text-slate-500"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="reg-password" className="block text-sm font-medium text-slate-200">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="reg-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (validationError) setValidationError(null);
                    }}
                    placeholder="Create a strong password"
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
                <PasswordStrengthMeter password={password} />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="reg-confirm" className="block text-sm font-medium text-slate-200">
                  Confirm password
                </label>
                <div className="relative">
                  <input
                    id="reg-confirm"
                    type={showConfirm ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (validationError) setValidationError(null);
                    }}
                    placeholder="Re-enter your password"
                    className="w-full pl-3.5 pr-11 py-2.5 rounded-lg bg-[#050812] border border-slate-700 focus:border-cyan-400 text-sm text-slate-100 placeholder:text-slate-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((v) => !v)}
                    aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded text-slate-400 hover:text-white cursor-pointer"
                  >
                    {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <label className="flex items-start gap-2.5 text-xs text-slate-300 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(e) => {
                    setAcceptedTerms(e.target.checked);
                    if (validationError) setValidationError(null);
                  }}
                  className="mt-0.5 rounded border-slate-700 bg-slate-900 text-cyan-500"
                />
                <span className="leading-relaxed">
                  I accept the CyberShield terms of use and understand that analyzer outputs are educational demonstrations.
                </span>
              </label>

              {validationError && (
                <p className="text-xs text-rose-400" role="alert">
                  {validationError}
                </p>
              )}

              {apiError && (
                <ErrorFeedbackCard
                  title="Registration Failed"
                  message={apiError}
                  retryLabel="Try Again"
                  onRetry={() => void submitRegistration()}
                  onDismiss={() => setApiError(null)}
                />
              )}

              <MagneticButton
                type="submit"
                variant="primary"
                disabled={loading}
                className="w-full py-2.5 px-4 text-sm font-semibold"
              >
                {loading ? 'Creating account...' : 'Create Account'}
              </MagneticButton>
            </form>

            <div className="pt-4 border-t border-slate-800/80 text-center text-xs text-slate-400">
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => onNavigate('login')}
                className="text-cyan-400 hover:text-cyan-300 font-medium cursor-pointer"
              >
                Sign in
              </button>
            </div>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
