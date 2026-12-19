import { PhoneOff, Sparkles } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { DemoNoticeBanner } from '../components/DemoNoticeBanner';
import { MagneticButton } from '../components/MagneticButton';
import { ScanResultPanel } from '../components/ScanResultPanel';
import { AnalysisLoadingSkeleton, ErrorFeedbackCard } from '../components/StateFeedback';
import { AmbientNetworkCanvas } from '../components/three/AmbientNetworkCanvas';
import { DIGITAL_ARREST_PRESETS } from '../data/seedData';
import { analyzeDigitalArrestDemo } from '../services/flaskApi';
import { PageId, ScanRecord } from '../types/cyber';

interface DigitalArrestPageProps {
  onSaveScan: (record: ScanRecord) => Promise<ScanRecord>;
  onNavigate: (page: PageId) => void;
}

const AGENCY_OPTIONS = [
  'CBI / Narcotics Control',
  'Customs / Courier Seizure Desk',
  'Cyber Crime Police Cell',
  'Telecom Authority (TRAI / DoT)',
  'Enforcement / Tax Department',
  'Local Police Station Notice'
];

const CHANNEL_OPTIONS = [
  'WhatsApp Video Call',
  'Skype / Zoom Video Call',
  'Automated IVR Call',
  'Voice Phone Call',
  'Physical Written Notice'
];

const COERCION_TACTICS = [
  'Threatened immediate arrest or warrant',
  'Demanded camera stay on / isolation from family',
  'Requested escrow, security deposit, or RBI verification transfer',
  'Asked for Aadhaar, PAN, or live bank balance on screen'
];

export function DigitalArrestPage({ onSaveScan, onNavigate }: DigitalArrestPageProps) {
  const [claimedAgency, setClaimedAgency] = useState(AGENCY_OPTIONS[0]);
  const [channel, setChannel] = useState(CHANNEL_OPTIONS[0]);
  const [transcript, setTranscript] = useState('');
  const [tactics, setTactics] = useState<string[]>([]);
  const [simulateError, setSimulateError] = useState(false);

  const [validationError, setValidationError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [result, setResult] = useState<ScanRecord | null>(null);

  const toggleTactic = (tactic: string) => {
    setTactics((prev) =>
      prev.includes(tactic) ? prev.filter((item) => item !== tactic) : [...prev, tactic]
    );
  };

  const applyPreset = (preset: (typeof DIGITAL_ARREST_PRESETS)[number]) => {
    setClaimedAgency(
      AGENCY_OPTIONS.find((a) => a.includes(preset.claimedAgency.split(' ')[0])) ||
        preset.claimedAgency
    );
    setChannel(preset.channel);
    setTranscript(preset.transcript);
    setTactics(preset.tactics);
    setValidationError(null);
    setApiError(null);
    setResult(null);
  };

  const runAnalysis = async () => {
    const trimmed = transcript.trim();
    if (trimmed.length < 20) {
      setValidationError(
        'Please describe what the caller claimed (at least 20 characters) to evaluate coercion patterns.'
      );
      return;
    }

    setValidationError(null);
    setApiError(null);
    setResult(null);
    setLoading(true);

    try {
      const scanResult = await analyzeDigitalArrestDemo({
        claimedAgency,
        channel,
        transcript: trimmed,
        tactics,
        simulateError
      });
      const savedScan = await onSaveScan(scanResult);
      setResult(savedScan);
    } catch (e) {
      setApiError(e instanceof Error ? e.message : 'Unexpected analyzer failure.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void runAnalysis();
  };

  const handleReset = () => {
    setTranscript('');
    setTactics([]);
    setValidationError(null);
    setApiError(null);
    setResult(null);
  };

  return (
    <div className="space-y-6">
      <div className="relative glass-panel rounded-xl p-6 overflow-hidden">
        <AmbientNetworkCanvas className="absolute inset-0 w-full h-full opacity-45" nodeCount={18} />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Digital Arrest Scam Analyzer
            </h1>
            <p className="text-sm text-slate-300 mt-1 max-w-2xl">
              Evaluate suspected fake law-enforcement calls, parcel contraband threats, and video-interrogation coercion scripts.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs text-cyan-300 bg-[#060B18]/90 border border-cyan-500/35 rounded-lg px-3.5 py-2 shrink-0">
            <PhoneOff className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Rule of thumb: Real police never conduct arrests on video calls.</span>
          </div>
        </div>
      </div>

      <DemoNoticeBanner context="Educational scam-pattern evaluator. If you are currently on a suspicious call, hang up immediately and contact Cyber Crime Helpline 1930 or your local police station." />

      <div className="glass-panel rounded-xl p-6 space-y-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-400 mr-1 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" aria-hidden="true" />
            Sample scam scenarios:
          </span>
          {DIGITAL_ARREST_PRESETS.map((preset) => (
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

        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label htmlFor="da-agency" className="block text-sm font-medium text-slate-200">
                Claimed Authority / Agency
              </label>
              <select
                id="da-agency"
                value={claimedAgency}
                onChange={(e) => setClaimedAgency(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#050812] border border-slate-700 focus:border-cyan-400 text-sm text-slate-100"
              >
                {AGENCY_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label htmlFor="da-channel" className="block text-sm font-medium text-slate-200">
                Contact Channel
              </label>
              <select
                id="da-channel"
                value={channel}
                onChange={(e) => setChannel(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#050812] border border-slate-700 focus:border-cyan-400 text-sm text-slate-100"
              >
                {CHANNEL_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="da-transcript" className="block text-sm font-medium text-slate-200">
              Caller Claims / Script Summary
            </label>
            <textarea
              id="da-transcript"
              rows={4}
              value={transcript}
              onChange={(e) => {
                setTranscript(e.target.value);
                if (validationError) setValidationError(null);
              }}
              placeholder="Describe what the caller claimed (e.g., illegal parcel seized at customs, stay on WhatsApp video, transfer money to RBI verification account)..."
              className="w-full px-4 py-3 rounded-lg bg-[#050812] border border-slate-700 focus:border-cyan-400 text-sm text-slate-100 placeholder:text-slate-500"
            />
            {validationError && (
              <p className="text-xs text-rose-400" role="alert">
                {validationError}
              </p>
            )}
          </div>

          <div className="space-y-2.5">
            <p className="text-sm font-medium text-slate-200">
              Observed Pressure Tactics (Select all that apply)
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {COERCION_TACTICS.map((tactic) => {
                const selected = tactics.includes(tactic);
                return (
                  <button
                    key={tactic}
                    type="button"
                    onClick={() => toggleTactic(tactic)}
                    aria-pressed={selected}
                    className={`px-3.5 py-2.5 rounded-lg border text-left text-xs font-medium transition-colors cursor-pointer ${
                      selected
                        ? 'bg-blue-600/20 border-cyan-400/60 text-cyan-200'
                        : 'bg-[#050812] border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    {tactic}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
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
              {loading ? 'Evaluating...' : 'Analyze Scam Pattern'}
            </MagneticButton>
          </div>
        </form>
      </div>

      {loading && <AnalysisLoadingSkeleton label="Checking coercion & agency impersonation indicators..." />}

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
