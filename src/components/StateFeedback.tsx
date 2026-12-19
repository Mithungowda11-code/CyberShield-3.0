import { AlertCircle, RefreshCw, SearchX } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';

export function AnalysisLoadingSkeleton({ label = 'Running educational pattern inspection...' }: { label?: string }) {
  const reduced = useReducedMotion();

  return (
    <div
      className="relative surface-panel rounded-xl p-6 space-y-5 overflow-hidden border-cyan-500/35 glow-border"
      role="status"
      aria-live="polite"
    >
      {!reduced && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 w-36 bg-gradient-to-r from-transparent via-cyan-400/15 to-transparent"
          initial={{ x: '-140%' }}
          animate={{ x: '420%' }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
        />
      )}

      <div className="relative z-10 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-5 h-5 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-medium text-cyan-300">{label}</p>
        </div>
        <span className="text-xs font-mono text-slate-400">Demonstration check</span>
      </div>

      {!reduced && (
        <div className="relative z-10 h-1 w-full bg-slate-900 rounded-full overflow-hidden">
          <motion.div
            className="h-full w-1/3 bg-gradient-to-r from-blue-600 via-cyan-400 to-blue-500 rounded-full"
            initial={{ x: '-100%' }}
            animate={{ x: '320%' }}
            transition={{ duration: 1.25, repeat: Infinity, ease: 'easeInOut' }}
          />
        </div>
      )}

      <div className="relative z-10 space-y-3">
        <div className="h-4 w-2/3 bg-slate-800/80 rounded animate-pulse" />
        <div className="h-3 w-full bg-slate-800/60 rounded animate-pulse" />
        <div className="h-3 w-5/6 bg-slate-800/60 rounded animate-pulse" />
      </div>
      <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
        <div className="h-20 bg-slate-900/90 border border-slate-800 rounded-lg animate-pulse" />
        <div className="h-20 bg-slate-900/90 border border-slate-800 rounded-lg animate-pulse" />
      </div>
    </div>
  );
}

export function ErrorFeedbackCard({
  title = 'Analysis Request Failed',
  message,
  retryLabel = 'Retry Analysis',
  onRetry,
  onDismiss
}: {
  title?: string;
  message: string;
  retryLabel?: string;
  onRetry?: () => void;
  onDismiss?: () => void;
}) {
  return (
    <div className="surface-panel rounded-xl p-5 border-rose-500/40 bg-rose-950/20" role="alert">
      <div className="flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" aria-hidden="true" />
        <div className="flex-1 space-y-3">
          <div>
            <h3 className="text-sm font-semibold text-rose-300">{title}</h3>
            <p className="text-sm text-slate-300 mt-1">{message}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {onRetry && (
              <button
                type="button"
                onClick={onRetry}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium bg-rose-500/20 text-rose-200 border border-rose-500/40 hover:bg-rose-500/30 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                {retryLabel}
              </button>
            )}
            {onDismiss && (
              <button
                type="button"
                onClick={onDismiss}
                className="px-3 py-2 text-xs font-medium text-slate-400 hover:text-slate-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Dismiss
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function EmptyStatePanel({
  title,
  description,
  actionLabel,
  onAction
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="surface-panel rounded-xl p-10 text-center flex flex-col items-center justify-center">
      <SearchX className="w-9 h-9 text-slate-500 mb-3" aria-hidden="true" />
      <h3 className="text-base font-semibold text-slate-100">{title}</h3>
      <p className="text-sm text-slate-400 mt-1.5 max-w-md">{description}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
