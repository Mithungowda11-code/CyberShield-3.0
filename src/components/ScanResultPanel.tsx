import { ArrowRight, CheckCircle2, FileWarning, RotateCcw, ShieldAlert } from 'lucide-react';
import { motion } from 'motion/react';
import { PageId, ScanRecord } from '../types/cyber';
import { RiskVerdictBadge } from './RiskVerdictBadge';

interface ScanResultPanelProps {
  result: ScanRecord;
  onReset: () => void;
  onNavigate: (page: PageId) => void;
}

export function ScanResultPanel({ result, onReset, onNavigate }: ScanResultPanelProps) {
  const formattedTime = new Date(result.createdAt).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  const barColor =
    result.riskLevel === 'High Risk'
      ? 'bg-gradient-to-r from-rose-500 to-rose-400'
      : result.riskLevel === 'Suspicious'
        ? 'bg-gradient-to-r from-amber-500 to-amber-300'
        : 'bg-gradient-to-r from-emerald-500 to-cyan-400';

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
      className="glass-panel rounded-xl overflow-hidden glow-border"
      aria-label="Demonstration scan analysis result"
    >
      <div className="px-6 py-5 border-b border-slate-800/90 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span className="font-mono text-cyan-400">{result.id}</span>
            <span aria-hidden="true">·</span>
            <span>Sample Demonstration Result</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{formattedTime}</span>
          </div>
          <h3 className="text-lg font-semibold text-slate-100 break-all">{result.target}</h3>
          <p className="text-xs text-slate-400">
            {result.category} · {result.channelOrSource} · {result.analysisEngine}
          </p>
        </div>

        <div className="flex flex-col sm:items-end gap-2 shrink-0">
          <RiskVerdictBadge level={result.riskLevel} score={result.riskScore} />
          <div className="w-40 h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${result.riskScore}%` }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className={`h-full ${barColor}`}
            />
          </div>
        </div>
      </div>

      <div className="p-6 space-y-6">
        <p className="text-sm text-slate-200 leading-relaxed">{result.summary}</p>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-2 border-t border-slate-800/80">
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-slate-100">Detected Pattern Indicators</h4>
            <ul className="divide-y divide-slate-800/70">
              {result.indicators.map((ind) => (
                <li key={ind.id} className="py-3 first:pt-1 last:pb-0 flex items-start gap-3">
                  {ind.severity === 'high' ? (
                    <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" aria-hidden="true" />
                  ) : ind.severity === 'medium' ? (
                    <FileWarning className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                  )}
                  <div className="space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-medium text-slate-100">{ind.label}</span>
                      <span className="text-xs text-slate-400">
                        · {ind.severity === 'high' ? 'High Signal' : ind.severity === 'medium' ? 'Medium Signal' : 'Nominal'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed">{ind.detail}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-slate-100">Recommended Defensive Actions</h4>
            <ul className="divide-y divide-slate-800/70">
              {result.recommendations.map((rec, index) => (
                <li key={index} className="py-3 first:pt-1 last:pb-0 flex items-start gap-3 text-sm text-slate-300">
                  <span className="font-mono text-xs text-cyan-400 tabular-nums mt-0.5">
                    0{index + 1}.
                  </span>
                  <span className="leading-relaxed">{rec}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-700 text-slate-200 hover:bg-slate-800/70 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Run Another Check
          </button>

          <button
            type="button"
            onClick={() => onNavigate('history')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 glow-accent"
          >
            View in Scan History
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </motion.section>
  );
}
