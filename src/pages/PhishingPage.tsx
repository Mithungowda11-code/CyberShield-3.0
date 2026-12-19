import { Link2, MailWarning, Sparkles } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { DemoNoticeBanner } from '../components/DemoNoticeBanner';
import { MagneticButton } from '../components/MagneticButton';
import { ScanResultPanel } from '../components/ScanResultPanel';
import { AnalysisLoadingSkeleton, ErrorFeedbackCard } from '../components/StateFeedback';
import { AmbientNetworkCanvas } from '../components/three/AmbientNetworkCanvas';
import { PHISHING_PRESETS } from '../data/seedData';
import { analyzePhishingDemo } from '../services/flaskApi';
import { PageId, ScanRecord } from '../types/cyber';

interface PhishingPageProps {
  onSaveScan: (record: ScanRecord) => Promise<ScanRecord>;
  onNavigate: (page: PageId) => void;
}

export function PhishingPage({ onSaveScan, onNavigate }: PhishingPageProps) {
  const [mode, setMode] = useState<'url' | 'message'>('url');
  const [content, setContent] = useState('');
  const [senderContext, setSenderContext] = useState('');
  const [simulateError, setSimulateError] = useState(false);

  const [validationError, setValidationError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [result, setResult] = useState<ScanRecord | null>(null);

  const validateInput = (): string | null => {
    const trimmed = content.trim();
    if (!trimmed) {
      return mode === 'url'
        ? 'Please enter a URL to inspect.'
        : 'Please paste an email or SMS message body to inspect.';
    }
    if (mode === 'url') {
      if (!/^https?:\/\/[^\s/$.?#].[^\s]*$/i.test(trimmed)) {
        return 'Enter a valid HTTP or HTTPS URL (for example, https://example-portal.com/login).';
      }
    } else if (trimmed.length < 15) {
      return 'Message text must be at least 15 characters long for pattern evaluation.';
    }
    return null;
  };

  const runAnalysis = async () => {
    const err = validateInput();
    if (err) {
      setValidationError(err);
      return;
    }

    setValidationError(null);
    setApiError(null);
    setResult(null);
    setLoading(true);

    try {
      const scanResult = await analyzePhishingDemo({
        mode,
        content: content.trim(),
        senderContext: senderContext.trim() || undefined,
        simulateError
      });
      const savedScan = await onSaveScan(scanResult);
      setResult(savedScan);
    } catch (e) {
      setApiError(e instanceof Error ? e.message : 'Unexpected analysis error.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void runAnalysis();
  };

  const applyPreset = (preset: (typeof PHISHING_PRESETS)[number]) => {
    setMode(preset.mode);
    setContent(preset.content);
    setSenderContext(preset.senderContext);
    setValidationError(null);
    setApiError(null);
    setResult(null);
  };

  const handleReset = () => {
    setContent('');
    setSenderContext('');
    setValidationError(null);
    setApiError(null);
    setResult(null);
  };

  return (
    <div className="space-y-6">
      <div className="relative glass-panel rounded-xl p-6 overflow-hidden">
        <AmbientNetworkCanvas className="absolute inset-0 w-full h-full opacity-45" nodeCount={18} />
        <div className="relative z-10">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Phishing Detection Analyzer
          </h1>
          <p className="text-sm text-slate-300 mt-1 max-w-2xl">
            Inspect suspicious links, SMS alerts, or emails for lookalike domains, urgency lures, and credential harvesting cues.
          </p>
        </div>
      </div>

      <DemoNoticeBanner context="This demonstration inspects domain hierarchy, TLD reputation heuristics, IP literals, and urgency phrases for educational training. Never open unverified links directly." />

      <div className="glass-panel rounded-xl p-6 space-y-6">
        {/* Segmented Mode Control & Presets */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="inline-flex p-1 bg-slate-900/90 border border-slate-800 rounded-lg self-start">
            <button
              type="button"
              onClick={() => {
                setMode('url');
                setValidationError(null);
              }}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                mode === 'url'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
              URL / Link Inspection
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('message');
                setValidationError(null);
              }}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                mode === 'message'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <MailWarning className="w-3.5 h-3.5" aria-hidden="true" />
              Email / SMS Message
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-400 mr-1 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" aria-hidden="true" />
              Sample inputs:
            </span>
            {PHISHING_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => applyPreset(preset)}
                className="px-3 py-1.5 rounded-lg border border-slate-700/90 bg-slate-900/70 hover:border-cyan-500/50 text-xs text-slate-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <div className="space-y-2">
            <label htmlFor="phishing-content" className="block text-sm font-medium text-slate-200">
              {mode === 'url' ? 'Suspicious URL or Domain Link' : 'Suspicious Email or SMS Text'}
            </label>
            {mode === 'url' ? (
              <input
                id="phishing-content"
                type="url"
                value={content}
                onChange={(e) => {
                  setContent(e.target.value);
                  if (validationError) setValidationError(null);
                }}
                placeholder="https://example-bank-kyc.verify-portal.xyz/login"
                className="w-full px-4 py-3 rounded-lg bg-[#050812] border border-slate-700 focus:border-cyan-400 text-sm font-mono text-slate-100 placeholder:text-slate-500"
              />
            ) : (
              <textarea
                id="phishing-content"
                rows={4}
                value={content}
                onChange={(e) => {
                  setContent(e.target.value);
                  if (validationError) setValidationError(null);
                }}
                placeholder="Paste the SMS or email text here (e.g., URGENT: Your account will be suspended tonight...)"
                className="w-full px-4 py-3 rounded-lg bg-[#050812] border border-slate-700 focus:border-cyan-400 text-sm text-slate-100 placeholder:text-slate-500"
              />
            )}
            {validationError && (
              <p className="text-xs text-rose-400" role="alert">
                {validationError}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
            <div className="space-y-2">
              <label htmlFor="sender-context" className="block text-xs font-medium text-slate-400">
                Sender Context (Optional)
              </label>
              <input
                id="sender-context"
                type="text"
                value={senderContext}
                onChange={(e) => setSenderContext(e.target.value)}
                placeholder="e.g., Unknown +91 SMS sender or spoofed support email"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#050812] border border-slate-800 focus:border-cyan-400 text-sm text-slate-100 placeholder:text-slate-500"
              />
            </div>

            <div className="flex items-center justify-between md:justify-end gap-4">
              <label className="inline-flex items-center gap-2 text-xs text-slate-400 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={simulateError}
                  onChange={(e) => setSimulateError(e.target.checked)}
                  className="rounded border-slate-700 bg-slate-900 text-cyan-500"
                />
                <span>Simulate API error state</span>
              </label>

              <MagneticButton
                type="submit"
                variant="primary"
                disabled={loading}
                className="px-5 py-2.5 text-sm"
              >
                {loading ? 'Analyzing...' : 'Analyze Pattern'}
              </MagneticButton>
            </div>
          </div>
        </form>
      </div>

      {loading && <AnalysisLoadingSkeleton label="Evaluating domain & phishing indicators..." />}

      {apiError && (
        <ErrorFeedbackCard
          message={apiError}
          onRetry={() => {
            setSimulateError(false);
            setApiError(null);
            void runAnalysis();
          }}
          onDismiss={() => setApiError(null)}
        />
      )}

      {result && !loading && (
        <ScanResultPanel result={result} onReset={handleReset} onNavigate={onNavigate} />
      )}
    </div>
  );
}
