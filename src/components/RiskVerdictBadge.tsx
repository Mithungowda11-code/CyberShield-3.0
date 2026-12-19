import { AlertTriangle, ShieldAlert, ShieldCheck } from 'lucide-react';
import { RiskLevel } from '../types/cyber';

interface RiskVerdictBadgeProps {
  level: RiskLevel;
  score?: number;
}

export function RiskVerdictBadge({ level, score }: RiskVerdictBadgeProps) {
  if (level === 'High Risk') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-400 whitespace-nowrap shrink-0">
        <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>High Risk</span>
        {typeof score === 'number' && (
          <span className="font-mono tabular-nums text-rose-300/90">({score}/100)</span>
        )}
      </span>
    );
  }

  if (level === 'Suspicious') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-400 whitespace-nowrap shrink-0">
        <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>Suspicious</span>
        {typeof score === 'number' && (
          <span className="font-mono tabular-nums text-amber-300/90">({score}/100)</span>
        )}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 whitespace-nowrap shrink-0">
      <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
      <span>Low Risk</span>
      {typeof score === 'number' && (
        <span className="font-mono tabular-nums text-emerald-300/90">({score}/100)</span>
      )}
    </span>
  );
}
