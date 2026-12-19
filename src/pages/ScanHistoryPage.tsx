import { Download, RotateCcw, Search, Trash2, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { DemoNoticeBanner } from '../components/DemoNoticeBanner';
import { MagneticButton } from '../components/MagneticButton';
import { RiskVerdictBadge } from '../components/RiskVerdictBadge';
import {
  AnalysisLoadingSkeleton,
  EmptyStatePanel,
  ErrorFeedbackCard
} from '../components/StateFeedback';
import { FLASK_API_BASE_URL } from '../services/flaskApi';
import { AnalyzerCategory, PageId, RiskLevel, ScanRecord } from '../types/cyber';

interface ScanHistoryPageProps {
  scans: ScanRecord[];
  scansLoading?: boolean;
  scansError?: string | null;
  onRetryScans?: () => void;
  onInspectScan?: (id: string) => Promise<ScanRecord | null>;
  onDeleteScan: (id: string) => Promise<void> | void;
  onResetDemo: () => Promise<void> | void;
  onNavigate: (page: PageId) => void;
}

export function ScanHistoryPage({
  scans,
  scansLoading = false,
  scansError = null,
  onRetryScans,
  onInspectScan,
  onDeleteScan,
  onResetDemo,
  onNavigate
}: ScanHistoryPageProps) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | AnalyzerCategory>('All');
  const [riskFilter, setRiskFilter] = useState<'All' | RiskLevel>('All');
  const [selectedScan, setSelectedScan] = useState<ScanRecord | null>(null);
  const [inspectLoading, setInspectLoading] = useState(false);
  const [inspectError, setInspectError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return scans.filter((item) => {
      const catOk = categoryFilter === 'All' || item.category === categoryFilter;
      const riskOk = riskFilter === 'All' || item.riskLevel === riskFilter;
      const qOk =
        !q ||
        item.target.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q) ||
        item.channelOrSource.toLowerCase().includes(q);
      return catOk && riskOk && qOk;
    });
  }, [scans, search, categoryFilter, riskFilter]);

  const handleInspect = async (scan: ScanRecord) => {
    setSelectedScan(scan);
    setInspectError(null);
    if (!onInspectScan || !FLASK_API_BASE_URL) return;

    setInspectLoading(true);
    try {
      const fresh = await onInspectScan(scan.id);
      if (fresh) {
        setSelectedScan(fresh);
      }
    } catch (err) {
      setInspectError(
        err instanceof Error ? err.message : 'Unable to fetch scan details from Flask.'
      );
    } finally {
      setInspectLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    setActionError(null);
    setDeletingId(id);
    try {
      await onDeleteScan(id);
      if (selectedScan?.id === id) {
        setSelectedScan(null);
      }
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to delete scan record.');
    } finally {
      setDeletingId(null);
    }
  };

  const handleResetSample = async () => {
    setActionError(null);
    try {
      await onResetDemo();
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Unable to restore sample demonstration scans.'
      );
    }
  };

  const exportCsv = () => {
    const headers = ['Scan ID', 'Category', 'Target', 'Source', 'Risk Level', 'Score', 'Timestamp'];
    const rows = filtered.map((s) => [
      s.id,
      s.category,
      `"${s.target.replace(/"/g, '""')}"`,
      `"${s.channelOrSource.replace(/"/g, '""')}"`,
      s.riskLevel,
      String(s.riskScore),
      s.createdAt
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'cybershield-scan-history.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Scan History
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Review logged demonstration checks, inspect indicator details, or export audit records.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => void handleResetSample()}
            disabled={scansLoading}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-700 hover:bg-slate-800/70 disabled:opacity-60 text-xs font-medium text-slate-300 cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Restore Sample Data
          </button>
          <MagneticButton
            type="button"
            variant="primary"
            onClick={exportCsv}
            disabled={filtered.length === 0}
            className="px-4 py-2 text-xs"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            Download CSV
          </MagneticButton>
        </div>
      </div>

      <DemoNoticeBanner
        context={
          FLASK_API_BASE_URL
            ? 'Educational demonstration scans persisted in your Flask SQLite account history.'
            : 'All records below represent educational demonstration scans stored locally in browser state, structured to match the planned Flask SQLite scans table.'
        }
      />

      {scansError && (
        <ErrorFeedbackCard
          title="Unable to Load Scan History"
          message={scansError}
          retryLabel="Retry"
          onRetry={onRetryScans}
        />
      )}

      {actionError && (
        <ErrorFeedbackCard
          title="Scan Action Failed"
          message={actionError}
          onDismiss={() => setActionError(null)}
        />
      )}

      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex p-1 bg-slate-900/90 border border-slate-800 rounded-lg gap-1">
            {(['All', 'Phishing', 'Digital Arrest', 'Malicious App'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  categoryFilter === cat
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <select
            value={riskFilter}
            onChange={(e) => setRiskFilter(e.target.value as 'All' | RiskLevel)}
            aria-label="Filter by risk level"
            className="px-3 py-2 rounded-lg bg-slate-900/90 border border-slate-800 text-xs text-slate-200"
          >
            <option value="All">All Verdicts</option>
            <option value="High Risk">High Risk</option>
            <option value="Suspicious">Suspicious</option>
            <option value="Low Risk">Low Risk</option>
          </select>
        </div>

        <div className="relative w-full lg:w-72">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search target, ID, or channel..."
            aria-label="Search scan history"
            className="w-full pl-10 pr-4 py-2 rounded-lg bg-[#080D1C] border border-slate-800 focus:border-cyan-400 text-sm text-slate-100 placeholder:text-slate-500"
          />
        </div>
      </div>

      {scansLoading && scans.length === 0 ? (
        <AnalysisLoadingSkeleton label="Loading your scan history from SQLite..." />
      ) : filtered.length === 0 ? (
        <EmptyStatePanel
          title="No matching scan records"
          description="Try clearing your search filters or run a new demonstration scan in one of the analyzers."
          actionLabel="Run Phishing Check"
          onAction={() => onNavigate('phishing')}
        />
      ) : (
        <section className="glass-panel rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-900/80 text-slate-400 text-xs border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4 font-medium">Scan ID</th>
                  <th className="py-3 px-4 font-medium">Category</th>
                  <th className="py-3 px-4 font-medium">Target Sample</th>
                  <th className="py-3 px-4 font-medium">Channel / Source</th>
                  <th className="py-3 px-4 font-medium">Verdict</th>
                  <th className="py-3 px-4 font-medium text-right">Date</th>
                  <th className="py-3 px-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {filtered.map((scan) => (
                  <tr key={scan.id} className="hover:bg-slate-900/45 transition-colors">
                    <td className="py-3 px-4 font-mono text-xs text-cyan-400 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => void handleInspect(scan)}
                        className="hover:underline cursor-pointer"
                      >
                        {scan.id}
                      </button>
                    </td>
                    <td className="py-3 px-4 text-slate-300 whitespace-nowrap">{scan.category}</td>
                    <td className="py-3 px-4 text-slate-100 max-w-xs truncate">
                      <button
                        type="button"
                        onClick={() => void handleInspect(scan)}
                        className="text-left hover:text-cyan-300 truncate max-w-full cursor-pointer"
                      >
                        {scan.target}
                      </button>
                    </td>
                    <td className="py-3 px-4 text-slate-400 whitespace-nowrap">
                      {scan.channelOrSource}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <RiskVerdictBadge level={scan.riskLevel} score={scan.riskScore} />
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs text-slate-400 tabular-nums whitespace-nowrap">
                      {new Date(scan.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => void handleInspect(scan)}
                          className="text-xs text-cyan-400 hover:text-cyan-300 font-medium cursor-pointer"
                        >
                          Inspect
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDelete(scan.id)}
                          disabled={deletingId === scan.id}
                          aria-label={`Delete scan ${scan.id}`}
                          className="p-1.5 rounded text-slate-400 hover:text-rose-400 hover:bg-slate-800/70 disabled:opacity-50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {selectedScan && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80"
          role="dialog"
          aria-modal="true"
          aria-labelledby="scan-detail-title"
        >
          <div className="glass-panel rounded-xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 space-y-5 glow-border">
            <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <span className="font-mono text-cyan-400">{selectedScan.id}</span>
                  <span aria-hidden="true">·</span>
                  <span>Sample Demonstration Report</span>
                  {inspectLoading && (
                    <span className="text-cyan-300 font-mono">· Syncing...</span>
                  )}
                </div>
                <h2 id="scan-detail-title" className="text-lg font-semibold text-white break-all">
                  {selectedScan.target}
                </h2>
                <RiskVerdictBadge level={selectedScan.riskLevel} score={selectedScan.riskScore} />
              </div>
              <button
                type="button"
                onClick={() => setSelectedScan(null)}
                className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer shrink-0"
                aria-label="Close scan report"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {inspectError && (
              <ErrorFeedbackCard
                title="Scan Refresh Failed"
                message={inspectError}
                onDismiss={() => setInspectError(null)}
              />
            )}

            <p className="text-sm text-slate-200 leading-relaxed">{selectedScan.summary}</p>

            <div className="space-y-2.5">
              <h3 className="text-xs font-semibold text-slate-300">Flagged Indicators</h3>
              <ul className="divide-y divide-slate-800/80 border border-slate-800 rounded-lg px-4">
                {selectedScan.indicators.map((ind) => (
                  <li key={ind.id} className="py-3 space-y-0.5">
                    <p className="text-sm font-medium text-white">{ind.label}</p>
                    <p className="text-xs text-slate-400">{ind.detail}</p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2.5">
              <h3 className="text-xs font-semibold text-slate-300">Recommended Actions</h3>
              <ul className="space-y-1.5 text-sm text-slate-300">
                {selectedScan.recommendations.map((rec, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="font-mono text-xs text-cyan-400 mt-0.5">0{i + 1}.</span>
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setSelectedScan(null)}
                className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium cursor-pointer"
              >
                Close Report
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
