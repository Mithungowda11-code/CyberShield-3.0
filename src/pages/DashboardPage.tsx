import {
  Activity,
  ArrowRight,
  BookOpen,
  GraduationCap,
  Link2,
  PhoneCall,
  Smartphone
} from 'lucide-react';
import { motion } from 'motion/react';
import { AnimatedCounter } from '../components/AnimatedCounter';
import { DemoNoticeBanner } from '../components/DemoNoticeBanner';
import { GlassTiltCard } from '../components/GlassTiltCard';
import { MagneticButton } from '../components/MagneticButton';
import { RiskVerdictBadge } from '../components/RiskVerdictBadge';
import { ErrorFeedbackCard } from '../components/StateFeedback';
import { AWARENESS_MODULES } from '../data/seedData';
import { PageId, QuizAttempt, ScanRecord } from '../types/cyber';

interface DashboardPageProps {
  scans: ScanRecord[];
  scansLoading?: boolean;
  scansError?: string | null;
  onRetryScans?: () => void;
  completedModules: string[];
  quizAttempts: QuizAttempt[];
  onNavigate: (page: PageId) => void;
}

export function DashboardPage({
  scans,
  scansLoading = false,
  scansError = null,
  onRetryScans,
  completedModules,
  quizAttempts,
  onNavigate
}: DashboardPageProps) {
  const highRiskCount = scans.filter((s) => s.riskLevel === 'High Risk').length;
  const suspiciousCount = scans.filter((s) => s.riskLevel === 'Suspicious').length;
  const lowRiskCount = scans.filter((s) => s.riskLevel === 'Low Risk').length;

  const bestQuiz = quizAttempts.reduce(
    (max, item) => Math.max(max, Math.round((item.score / item.total) * 100)),
    0
  );

  const phishingCount = scans.filter((s) => s.category === 'Phishing').length;
  const digitalArrestCount = scans.filter((s) => s.category === 'Digital Arrest').length;
  const appCount = scans.filter((s) => s.category === 'Malicious App').length;
  const totalScans = Math.max(1, scans.length);

  const recentScans = scans.slice(0, 5);

  const categoryBars = [
    {
      label: 'Phishing & Smishing',
      count: phishingCount,
      color: 'bg-gradient-to-r from-blue-600 to-blue-400'
    },
    {
      label: 'Digital Arrest Scams',
      count: digitalArrestCount,
      color: 'bg-gradient-to-r from-cyan-500 to-cyan-300'
    },
    {
      label: 'Malicious Applications',
      count: appCount,
      color: 'bg-gradient-to-r from-violet-600 to-indigo-400'
    }
  ];

  const avgRisk =
    scans.length > 0
      ? Math.round(scans.reduce((acc, s) => acc + s.riskScore, 0) / scans.length)
      : 0;

  const toolCards: {
    id: PageId;
    title: string;
    subtitle: string;
    icon: typeof Link2;
    accent: string;
  }[] = [
    {
      id: 'phishing',
      title: 'Phishing Link & SMS Check',
      subtitle: 'Inspect URLs or deceptive messages',
      icon: Link2,
      accent: 'text-blue-400'
    },
    {
      id: 'digital-arrest',
      title: 'Digital Arrest Scam Analyzer',
      subtitle: 'Evaluate video-call & coercion scripts',
      icon: PhoneCall,
      accent: 'text-cyan-400'
    },
    {
      id: 'malicious-apps',
      title: 'Malicious App Checker',
      subtitle: 'Audit APK sources & dangerous permissions',
      icon: Smartphone,
      accent: 'text-violet-400'
    },
    {
      id: 'awareness',
      title: 'Awareness Center',
      subtitle: 'Read guided defense playbooks',
      icon: BookOpen,
      accent: 'text-emerald-400'
    },
    {
      id: 'quiz',
      title: 'Interactive Readiness Quiz',
      subtitle: 'Test threat recognition in 10 scenarios',
      icon: GraduationCap,
      accent: 'text-amber-400'
    }
  ];

  // Animated Gauge Ring for Readiness
  const readinessScore = Math.round(
    bestQuiz * 0.65 + (completedModules.length / AWARENESS_MODULES.length) * 35
  );
  const ringRadius = 40;
  const ringCirc = 2 * Math.PI * ringRadius;
  const ringOffset = ringCirc - (readinessScore / 100) * ringCirc;

  return (
    <div className="space-y-7">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Security Overview
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Monitor demonstration threat scans, awareness module progress, and readiness benchmarks.
          </p>
        </div>

        <MagneticButton
          type="button"
          variant="secondary"
          onClick={() => onNavigate('risk-analysis')}
          className="px-4 py-2 text-xs self-start sm:self-auto"
        >
          <Activity className="w-4 h-4 text-cyan-400" aria-hidden="true" />
          Open Full Risk Analysis
        </MagneticButton>
      </div>

      <DemoNoticeBanner />

      {scansLoading && (
        <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800 text-xs text-cyan-300 flex items-center gap-2.5">
          <div className="w-3.5 h-3.5 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin shrink-0" />
          <span>Loading your persisted scan history from Flask...</span>
        </div>
      )}

      {scansError && (
        <ErrorFeedbackCard
          title="Unable to Load Scan History"
          message={scansError}
          retryLabel="Retry"
          onRetry={onRetryScans}
        />
      )}

      {/* 4-Column Floating Glass KPI Strip */}
      <section
        aria-label="Security overview metrics"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 glass-panel rounded-xl divide-y sm:divide-y-0 sm:divide-x divide-slate-800/80 glow-border"
      >
        <div className="p-5">
          <p className="text-xs font-medium text-slate-400">Sample Scans Logged</p>
          <p className="text-2xl font-display font-bold text-white tabular-nums mt-2">
            <AnimatedCounter value={scans.length} />
          </p>
          <p className="text-xs text-slate-400 mt-1 tabular-nums">
            Mean risk score: <AnimatedCounter value={avgRisk} suffix="/100" />
          </p>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-slate-400">High-Risk Samples Flagged</p>
          <p className="text-2xl font-display font-bold text-rose-400 tabular-nums mt-2">
            <AnimatedCounter value={highRiskCount} />
          </p>
          <p className="text-xs text-slate-400 mt-1 tabular-nums">
            {suspiciousCount} suspicious · {lowRiskCount} low risk
          </p>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-slate-400">Best Quiz Accuracy</p>
          <p className="text-2xl font-display font-bold text-cyan-400 tabular-nums mt-2">
            <AnimatedCounter value={bestQuiz} suffix="%" />
          </p>
          <p className="text-xs text-slate-400 mt-1 tabular-nums">
            {quizAttempts.length} completed attempt{quizAttempts.length === 1 ? '' : 's'}
          </p>
        </div>

        <div className="p-5 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-400">Playbooks Completed</p>
            <p className="text-2xl font-display font-bold text-violet-300 tabular-nums mt-2">
              <AnimatedCounter value={completedModules.length} />/{AWARENESS_MODULES.length}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              Readiness:{' '}
              <span className="font-mono tabular-nums text-cyan-300">
                <AnimatedCounter value={readinessScore} suffix="%" />
              </span>
            </p>
          </div>

          <svg width="56" height="56" viewBox="0 0 96 96" className="shrink-0" aria-hidden="true">
            <circle cx="48" cy="48" r={ringRadius} fill="none" stroke="#1e293b" strokeWidth="8" />
            <motion.circle
              cx="48"
              cy="48"
              r={ringRadius}
              fill="none"
              stroke="url(#shieldGaugeGrad)"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={ringCirc}
              initial={{ strokeDashoffset: ringCirc }}
              animate={{ strokeDashoffset: ringOffset }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              transform="rotate(-90 48 48)"
            />
            <defs>
              <linearGradient id="shieldGaugeGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#22d3ee" />
                <stop offset="100%" stopColor="#8b5cf6" />
              </linearGradient>
            </defs>
          </svg>
        </div>
      </section>

      {/* Main Analytics + 3D Glass Quick-Launch Tool Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Vector Distribution Glass Panel */}
        <section className="lg:col-span-7 glass-panel rounded-xl p-6 space-y-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-base font-semibold text-white">
                Scanned Threat Vector Distribution
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Breakdown of demonstration checks logged across platform analyzers
              </p>
            </div>
            <span className="text-xs font-mono text-slate-400 tabular-nums">
              Total: {scans.length}
            </span>
          </div>

          <div className="space-y-4">
            {categoryBars.map((item) => {
              const pct = Math.round((item.count / totalScans) * 100);
              return (
                <div key={item.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-200 font-medium">{item.label}</span>
                    <span className="font-mono tabular-nums text-slate-300">
                      {item.count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full bg-slate-900/90 rounded-full overflow-hidden border border-slate-800/80">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                      className={`h-full ${item.color}`}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Animated Severity Ratio Bar */}
          <div className="pt-4 border-t border-slate-800/80 space-y-2.5">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Risk Verdict Proportion</span>
              <span className="font-mono tabular-nums">
                High {highRiskCount} · Suspicious {suspiciousCount} · Low {lowRiskCount}
              </span>
            </div>
            <div className="h-3 w-full rounded-md overflow-hidden bg-slate-900 flex">
              <div
                className="bg-rose-500 h-full transition-all duration-300"
                style={{ width: `${(highRiskCount / totalScans) * 100}%` }}
                title={`High Risk: ${highRiskCount}`}
              />
              <div
                className="bg-amber-400 h-full transition-all duration-300"
                style={{ width: `${(suspiciousCount / totalScans) * 100}%` }}
                title={`Suspicious: ${suspiciousCount}`}
              />
              <div
                className="bg-emerald-400 h-full transition-all duration-300"
                style={{ width: `${(lowRiskCount / totalScans) * 100}%` }}
                title={`Low Risk: ${lowRiskCount}`}
              />
            </div>
          </div>
        </section>

        {/* Quick-Launch 3D Tool Cards */}
        <section className="lg:col-span-5 space-y-3">
          <div className="px-1">
            <h2 className="font-display text-base font-semibold text-white">
              Quick Threat Analyzers
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Launch a pattern demonstration or continue training
            </p>
          </div>

          <div className="space-y-2.5">
            {toolCards.map((card) => {
              const Icon = card.icon;
              return (
                <GlassTiltCard key={card.id}>
                  <button
                    type="button"
                    onClick={() => onNavigate(card.id)}
                    className="w-full p-3.5 flex items-center justify-between gap-3 text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Icon className={`w-4 h-4 ${card.accent} shrink-0`} aria-hidden="true" />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-100 truncate">{card.title}</p>
                        <p className="text-xs text-slate-400 truncate">{card.subtitle}</p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
                  </button>
                </GlassTiltCard>
              );
            })}
          </div>
        </section>
      </div>

      {/* Recent Scan Log Floating Glass Table */}
      <section className="glass-panel rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-800/80 flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-base font-semibold text-white">
              Recent Demonstration Scans
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Latest sample entries stored locally (sync-ready for Flask SQLite backend)
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('history')}
            className="text-xs font-medium text-cyan-400 hover:text-cyan-300 cursor-pointer whitespace-nowrap shrink-0"
          >
            View All History
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-900/70 text-slate-400 text-xs border-b border-slate-800/80">
              <tr>
                <th className="py-2.5 px-4 font-medium">Scan ID</th>
                <th className="py-2.5 px-4 font-medium">Category</th>
                <th className="py-2.5 px-4 font-medium">Target Sample</th>
                <th className="py-2.5 px-4 font-medium">Verdict</th>
                <th className="py-2.5 px-4 font-medium text-right">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {recentScans.map((scan) => (
                <tr
                  key={scan.id}
                  onClick={() => onNavigate('history')}
                  className="hover:bg-slate-900/50 transition-colors cursor-pointer"
                >
                  <td className="py-3 px-4 font-mono text-xs text-cyan-400 whitespace-nowrap">
                    {scan.id}
                  </td>
                  <td className="py-3 px-4 text-slate-300 whitespace-nowrap">{scan.category}</td>
                  <td className="py-3 px-4 text-slate-100 max-w-xs truncate">{scan.target}</td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <RiskVerdictBadge level={scan.riskLevel} score={scan.riskScore} />
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-xs text-slate-400 tabular-nums whitespace-nowrap">
                    {new Date(scan.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
