import { CheckCircle2, ShieldAlert } from 'lucide-react';
import { evaluatePasswordStrength } from '../services/authApi';

interface PasswordStrengthMeterProps {
  password: string;
}

export function PasswordStrengthMeter({ password }: PasswordStrengthMeterProps) {
  if (!password) return null;

  const result = evaluatePasswordStrength(password);

  const segmentColor =
    result.score <= 1
      ? 'bg-rose-500'
      : result.score === 2
        ? 'bg-amber-400'
        : result.score === 3
          ? 'bg-blue-400'
          : 'bg-emerald-400';

  const labelColor =
    result.score <= 1
      ? 'text-rose-400'
      : result.score === 2
        ? 'text-amber-400'
        : result.score === 3
          ? 'text-cyan-300'
          : 'text-emerald-400';

  return (
    <div className="space-y-2 pt-1" aria-live="polite">
      <div className="flex items-center justify-between text-xs">
        <span className="text-slate-400">Password strength</span>
        <span className={`inline-flex items-center gap-1 font-medium ${labelColor}`}>
          {result.score >= 3 ? (
            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
          ) : (
            <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
          )}
          {result.label}
        </span>
      </div>

      <div className="grid grid-cols-4 gap-1.5">
        {[1, 2, 3, 4].map((step) => (
          <div
            key={step}
            className={`h-1.5 rounded-full transition-colors ${
              result.score >= step ? segmentColor : 'bg-slate-800'
            }`}
          />
        ))}
      </div>

      <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-slate-400">
        <span className={result.checks.length ? 'text-emerald-400' : ''}>8+ chars</span>
        <span aria-hidden="true">·</span>
        <span className={result.checks.mixedCase ? 'text-emerald-400' : ''}>Upper & lower</span>
        <span aria-hidden="true">·</span>
        <span className={result.checks.number ? 'text-emerald-400' : ''}>Number</span>
        <span aria-hidden="true">·</span>
        <span className={result.checks.symbol ? 'text-emerald-400' : ''}>Symbol</span>
      </div>
    </div>
  );
}
