import { Sparkles } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { DemoNoticeBanner } from '../components/DemoNoticeBanner';
import { MagneticButton } from '../components/MagneticButton';
import { ScanResultPanel } from '../components/ScanResultPanel';
import { AnalysisLoadingSkeleton, ErrorFeedbackCard } from '../components/StateFeedback';
import { AmbientNetworkCanvas } from '../components/three/AmbientNetworkCanvas';
import { MALICIOUS_APP_PRESETS } from '../data/seedData';
import { analyzeMaliciousAppDemo } from '../services/flaskApi';
import { PageId, ScanRecord } from '../types/cyber';

interface MaliciousAppsPageProps {
  onSaveScan: (record: ScanRecord) => Promise<ScanRecord>;
  onNavigate: (page: PageId) => void;
}

const INSTALL_SOURCES = [
  'Google Play / App Store',
  'WhatsApp / Direct APK Link',
  'SMS Shortlink',
  'Third-Party Site'
];

const PERMISSION_OPTIONS = [
  { id: 'READ_SMS', label: 'Read SMS / OTPs', note: 'Exposes banking & 2FA codes' },
  { id: 'BIND_ACCESSIBILITY_SERVICE', label: 'Accessibility Service', note: 'Reads screen & simulates taps' },
  { id: 'SYSTEM_ALERT_WINDOW', label: 'Draw Over Other Apps', note: 'Enables fake login overlays' },
  { id: 'DEVICE_ADMIN', label: 'Device Administrator', note: 'Blocks normal uninstallation' },
  { id: 'REQUEST_INSTALL_PACKAGES', label: 'Install Unknown Packages', note: 'Can drop secondary APKs' },
  { id: 'MEDIA_PROJECTION', label: 'Screen Recording / Casting', note: 'Captures PINs and UPI flows' },
  { id: 'READ_CONTACTS', label: 'Contacts & Call Logs', note: 'Used for harassment & spread' },
  { id: 'CAMERA', label: 'Camera Access', note: 'Standard for QR or video apps' }
];

export function MaliciousAppsPage({ onSaveScan, onNavigate }: MaliciousAppsPageProps) {
  const [appName, setAppName] = useState('');
  const [packageId, setPackageId] = useState('');
  const [installSource, setInstallSource] = useState(INSTALL_SOURCES[1]);
  const [permissions, setPermissions] = useState<string[]>([]);
  const [simulateError, setSimulateError] = useState(false);

  const [validationError, setValidationError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [result, setResult] = useState<ScanRecord | null>(null);

  const togglePermission = (permId: string) => {
    setPermissions((prev) =>
      prev.includes(permId) ? prev.filter((p) => p !== permId) : [...prev, permId]
    );
  };

  const applyPreset = (preset: (typeof MALICIOUS_APP_PRESETS)[number]) => {
    setAppName(preset.appName);
    setPackageId(preset.packageId);
    setInstallSource(preset.installSource);
    setPermissions(preset.permissions);
    setValidationError(null);
    setApiError(null);
    setResult(null);
  };

  const runAnalysis = async () => {
    const trimmedName = appName.trim();
    const trimmedPkg = packageId.trim();

    if (trimmedName.length < 2) {
      setValidationError('Enter the application display name (at least 2 characters).');
      return;
    }
    if (!/^[a-zA-Z0-9_.-]+\.[a-zA-Z0-9_.-]+$/.test(trimmedPkg)) {
      setValidationError(
        'Enter a valid package identifier or APK filename (for example, com.example.kyc.apk).'
      );
      return;
    }

    setValidationError(null);
    setApiError(null);
    setResult(null);
    setLoading(true);

    try {
      const scanResult = await analyzeMaliciousAppDemo({
        appName: trimmedName,
        packageId: trimmedPkg,
        installSource,
        permissions,
        simulateError
      });
      const savedScan = await onSaveScan(scanResult);
      setResult(savedScan);
    } catch (e) {
      setApiError(e instanceof Error ? e.message : 'Unexpected permission audit error.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void runAnalysis();
  };

  const handleReset = () => {
    setAppName('');
    setPackageId('');
    setPermissions([]);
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
            Malicious Application Checker
          </h1>
          <p className="text-sm text-slate-300 mt-1 max-w-2xl">
            Evaluate sideloaded APKs, distribution channels, and toxic permission combinations before installing on mobile devices.
          </p>
        </div>
      </div>

      <DemoNoticeBanner context="Heuristic metadata and permission risk simulator. This page does not inspect binary executable signatures or replace device Play Protect / antivirus scanning." />

      <div className="glass-panel rounded-xl p-6 space-y-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-400 mr-1 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" aria-hidden="true" />
            Sample app profiles:
          </span>
          {MALICIOUS_APP_PRESETS.map((preset) => (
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
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <label htmlFor="app-name" className="block text-sm font-medium text-slate-200">
                Application Name
              </label>
              <input
                id="app-name"
                type="text"
                value={appName}
                onChange={(e) => {
                  setAppName(e.target.value);
                  if (validationError) setValidationError(null);
                }}
                placeholder="e.g., FastCredit KYC Update"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#050812] border border-slate-700 focus:border-cyan-400 text-sm text-slate-100 placeholder:text-slate-500"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="package-id" className="block text-sm font-medium text-slate-200">
                Package ID or APK Filename
              </label>
              <input
                id="package-id"
                type="text"
                value={packageId}
                onChange={(e) => {
                  setPackageId(e.target.value);
                  if (validationError) setValidationError(null);
                }}
                placeholder="com.fastcredit.kyc.apk"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#050812] border border-slate-700 focus:border-cyan-400 text-sm font-mono text-slate-100 placeholder:text-slate-500"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="install-source" className="block text-sm font-medium text-slate-200">
                Distribution Source
              </label>
              <select
                id="install-source"
                value={installSource}
                onChange={(e) => setInstallSource(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#050812] border border-slate-700 focus:border-cyan-400 text-sm text-slate-100"
              >
                {INSTALL_SOURCES.map((src) => (
                  <option key={src} value={src}>
                    {src}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {validationError && (
            <p className="text-xs text-rose-400" role="alert">
              {validationError}
            </p>
          )}

          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-200">
                Requested Mobile Permissions
              </p>
              <span className="text-xs font-mono text-slate-400 tabular-nums">
                {permissions.length} selected
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {PERMISSION_OPTIONS.map((perm) => {
                const selected = permissions.includes(perm.id);
                return (
                  <button
                    key={perm.id}
                    type="button"
                    onClick={() => togglePermission(perm.id)}
                    aria-pressed={selected}
                    className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                      selected
                        ? 'bg-blue-600/20 border-cyan-400/60 text-cyan-100'
                        : 'bg-[#050812] border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <p className="text-xs font-semibold">{perm.label}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">{perm.note}</p>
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
              {loading ? 'Auditing...' : 'Audit App Permissions'}
            </MagneticButton>
          </div>
        </form>
      </div>

      {loading && <AnalysisLoadingSkeleton label="Evaluating APK source & permission combinations..." />}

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
