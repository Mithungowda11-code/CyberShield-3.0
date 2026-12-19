import { Download } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useMemo, useState } from 'react';
import { AnimatedCounter } from '../components/AnimatedCounter';
import { DemoNoticeBanner } from '../components/DemoNoticeBanner';
import { MagneticButton } from '../components/MagneticButton';
import { EmptyStatePanel, ErrorFeedbackCard } from '../components/StateFeedback';
import { AnalyzerCategory, PageId, ScanRecord } from '../types/cyber';

interface RiskAnalysisPageProps {
  scans: ScanRecord[];
  scansLoading?: boolean;
  scansError?: string | null;
  onRetryScans?: () => void;
  onNavigate: (page: PageId) => void;
}

export function RiskAnalysisPage({
  scans,
  scansLoading = false,
  scansError = null,
  onRetryScans,
  onNavigate
}: RiskAnalysisPageProps) {
  const reduced = useReducedMotion();
  const [categoryFilter, setCategoryFilter] = useState<'All' | AnalyzerCategory>('All');
  const [exportMessage, setExportMessage] = useState<string | null>(null);

  const filteredScans = useMemo(() => {
    if (categoryFilter === 'All') return scans;
    return scans.filter((s) => s.category === categoryFilter);
  }, [scans, categoryFilter]);

  const stats = useMemo(() => {
    const total = filteredScans.length;
    const high = filteredScans.filter((s) => s.riskLevel === 'High Risk').length;
    const suspicious = filteredScans.filter((s) => s.riskLevel === 'Suspicious').length;
    const low = filteredScans.filter((s) => s.riskLevel === 'Low Risk').length;
    const avgScore =
      total > 0 ? Math.round(filteredScans.reduce((acc, s) => acc + s.riskScore, 0) / total) : 0;

    const indicatorCounts = new Map<string, { label: string; count: number; highCount: number }>();
    filteredScans.forEach((scan) => {
      scan.indicators.forEach((ind) => {
        const existing = indicatorCounts.get(ind.label) || {
          label: ind.label,
          count: 0,
          highCount: 0
        };
        existing.count += 1;
        if (ind.severity === 'high') existing.highCount += 1;
        indicatorCounts.set(ind.label, existing);
      });
    });

    const topIndicators = Array.from(indicatorCounts.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);

    const buckets = [
      { label: '0–29 (Low)', count: filteredScans.filter((s) => s.riskScore < 30).length, color: '#34d399' },
      {
        label: '30–69 (Suspicious)',
        count: filteredScans.filter((s) => s.riskScore >= 30 && s.riskScore < 70).length,
        color: '#fbbf24'
      },
      { label: '70–100 (High)', count: filteredScans.filter((s) => s.riskScore >= 70).length, color: '#fb7185' }
    ];

    return { total, high, suspicious, low, avgScore, topIndicators, buckets };
  }, [filteredScans]);

  const handleExportReport = () => {
    const payload = {
      generatedAt: new Date().toISOString(),
      filter: categoryFilter,
      note: 'CyberShield Educational Demonstration Risk Summary',
      summary: {
        totalScans: stats.total,
        averageRiskScore: stats.avgScore,
        highRiskCount: stats.high,
        suspiciousCount: stats.suspicious,
        lowRiskCount: stats.low
      },
      topIndicators: stats.topIndicators,
      scans: filteredScans
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `cybershield-risk-analysis-${categoryFilter.toLowerCase().replace(/\s+/g, '-')}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setExportMessage('Risk summary JSON downloaded.');
    setTimeout(() => setExportMessage(null), 3000);
  };

  const totalForRing = Math.max(1, stats.total);
  const circumference = 2 * Math.PI * 52;
  const highDash = (stats.high / totalForRing) * circumference;
  const suspDash = (stats.suspicious / totalForRing) * circumference;
  const lowDash = (stats.low / totalForRing) * circumference;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Risk Analysis Dashboard
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Aggregated pattern telemetry, risk score distribution, and recurring red-flag indicators across demonstration scans.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {exportMessage && <span className="text-xs text-cyan-400">{exportMessage}</span>}
          <MagneticButton
            type="button"
            variant="primary"
            onClick={handleExportReport}
            disabled={filteredScans.length === 0}
            className="px-4 py-2 text-xs"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            Export JSON Report
          </MagneticButton>
        </div>
      </div>

      <DemoNoticeBanner context="Analytics aggregate sample demonstration scans stored in your Flask SQLite account history." />

      {scansLoading && (
        <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800 text-xs text-cyan-300 flex items-center gap-2.5">
          <div className="w-3.5 h-3.5 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin shrink-0" />
          <span>Syncing scan telemetry from Flask...</span>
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

      <div className="inline-flex flex-wrap p-1 bg-slate-900/90 border border-slate-800 rounded-lg gap-1">
        {(['All', 'Phishing', 'Digital Arrest', 'Malicious App'] as const).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategoryFilter(cat)}
            className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              categoryFilter === cat
                ? 'bg-blue-600 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {cat === 'All' ? 'All Threat Vectors' : cat}
          </button>
        ))}
      </div>

      {filteredScans.length === 0 ? (
        <EmptyStatePanel
          title="No demonstration scans match this filter"
          description="Run a sample check in Phishing Detection, Digital Arrest Analyzer, or Malicious App Checker to populate analytics."
          actionLabel="Run Phishing Check"
          onAction={() => onNavigate('phishing')}
        />
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 glass-panel rounded-xl divide-y sm:divide-y-0 sm:divide-x divide-slate-800/80 glow-border">
            <div className="p-5">
              <p className="text-xs text-slate-400">Filtered Scans</p>
              <p className="text-2xl font-display font-bold text-white tabular-nums mt-1.5">
                <AnimatedCounter value={stats.total} />
              </p>
            </div>
            <div className="p-5">
              <p className="text-xs text-slate-400">Mean Risk Score</p>
              <p className="text-2xl font-display font-bold text-cyan-400 tabular-nums mt-1.5">
                <AnimatedCounter value={stats.avgScore} suffix="/100" />
              </p>
            </div>
            <div className="p-5">
              <p className="text-xs text-slate-400">High-Risk Rate</p>
              <p className="text-2xl font-display font-bold text-rose-400 tabular-nums mt-1.5">
                <AnimatedCounter value={Math.round((stats.high / totalForRing) * 100)} suffix="%" />
              </p>
            </div>
            <div className="p-5">
              <p className="text-xs text-slate-400">Low-Risk Rate</p>
              <p className="text-2xl font-display font-bold text-emerald-400 tabular-nums mt-1.5">
                <AnimatedCounter value={Math.round((stats.low / totalForRing) * 100)} suffix="%" />
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <section className="lg:col-span-5 glass-panel rounded-xl p-6 space-y-5">
              <div>
                <h2 className="font-display text-base font-semibold text-white">
                  Verdict Classification Split
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Proportional distribution across risk tiers
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-6 py-2">
                <svg width="140" height="140" viewBox="0 0 140 140" className="shrink-0" role="img" aria-label="Verdict classification donut chart">
                  <circle cx="70" cy="70" r="52" fill="none" stroke="#1e293b" strokeWidth="16" />
                  <motion.circle
                    cx="70"
                    cy="70"
                    r="52"
                    fill="none"
                    stroke="#f43f5e"
                    strokeWidth="16"
                    initial={reduced ? false : { strokeDasharray: `0 ${circumference}` }}
                    animate={{ strokeDasharray: `${highDash} ${circumference}` }}
                    transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                    strokeDashoffset="0"
                    transform="rotate(-90 70 70)"
                  />
                  <motion.circle
                    cx="70"
                    cy="70"
                    r="52"
                    fill="none"
                    stroke="#fbbf24"
                    strokeWidth="16"
                    initial={reduced ? false : { strokeDasharray: `0 ${circumference}` }}
                    animate={{
                      strokeDasharray: `${suspDash} ${circumference}`,
                      strokeDashoffset: -highDash
                    }}
                    transition={{ duration: 0.55, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
                    transform="rotate(-90 70 70)"
                  />
                  <motion.circle
                    cx="70"
                    cy="70"
                    r="52"
                    fill="none"
                    stroke="#34d399"
                    strokeWidth="16"
                    initial={reduced ? false : { strokeDasharray: `0 ${circumference}` }}
                    animate={{
                      strokeDasharray: `${lowDash} ${circumference}`,
                      strokeDashoffset: -(highDash + suspDash)
                    }}
                    transition={{ duration: 0.55, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
                    transform="rotate(-90 70 70)"
                  />
                  <text
                    x="70"
                    y="67"
                    textAnchor="middle"
                    className="fill-white text-xl font-bold font-mono"
                  >
                    {stats.avgScore}
                  </text>
                  <text
                    x="70"
                    y="84"
                    textAnchor="middle"
                    className="fill-slate-400 text-[10px]"
                  >
                    AVG SCORE
                  </text>
                </svg>

                <div className="space-y-3 w-full">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-rose-400 font-medium">High Risk (70–100)</span>
                    <span className="font-mono tabular-nums text-slate-200">{stats.high}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-amber-400 font-medium">Suspicious (35–69)</span>
                    <span className="font-mono tabular-nums text-slate-200">{stats.suspicious}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-emerald-400 font-medium">Low Risk (0–34)</span>
                    <span className="font-mono tabular-nums text-slate-200">{stats.low}</span>
                  </div>
                </div>
              </div>
            </section>

            <section className="lg:col-span-7 glass-panel rounded-xl p-6 space-y-5">
              <div>
                <h2 className="font-display text-base font-semibold text-white">
                  Risk Score Histogram
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Frequency of demonstration samples by score band
                </p>
              </div>

              <div className="space-y-4 pt-2">
                {stats.buckets.map((bucket) => {
                  const pct = Math.round((bucket.count / totalForRing) * 100);
                  return (
                    <div key={bucket.label} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-200 font-medium">{bucket.label}</span>
                        <span className="font-mono tabular-nums text-slate-300">
                          {bucket.count} scans ({pct}%)
                        </span>
                      </div>
                      <div className="h-3 w-full bg-slate-900 rounded-md overflow-hidden border border-slate-800">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${pct}%` }}
                          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                          className="h-full"
                          style={{ backgroundColor: bucket.color }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>

          <section className="glass-panel rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-800/80">
              <h2 className="font-display text-base font-semibold text-white">
                Top Recurring Threat Indicators
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Most frequently triggered heuristic cues across analyzed samples
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-slate-900/70 text-slate-400 text-xs border-b border-slate-800">
                  <tr>
                    <th className="py-2.5 px-4 font-medium">Indicator Pattern</th>
                    <th className="py-2.5 px-4 font-medium text-right">Occurrences</th>
                    <th className="py-2.5 px-4 font-medium text-right">High-Signal Hits</th>
                    <th className="py-2.5 px-4 font-medium text-right">Share of Scans</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {stats.topIndicators.map((ind) => (
                    <tr key={ind.label} className="hover:bg-slate-900/40">
                      <td className="py-3 px-4 font-medium text-slate-100">{ind.label}</td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-200">
                        {ind.count}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-rose-400">
                        {ind.highCount}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-cyan-400">
                        {Math.round((ind.count / totalForRing) * 100)}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
