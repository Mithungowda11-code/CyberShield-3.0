import { Info } from 'lucide-react';

interface DemoNoticeBannerProps {
  context?: string;
}

export function DemoNoticeBanner({ context }: DemoNoticeBannerProps) {
  return (
    <div className="glass-panel rounded-xl px-4 py-3.5 flex items-start gap-3 text-sm text-slate-300">
      <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" aria-hidden="true" />
      <div className="space-y-1 leading-relaxed">
        <p className="text-slate-200 font-medium">
          Educational Demonstration Mode{' '}
          <span className="text-slate-400 font-normal">
            · Pattern Simulation Engine (No Live Antivirus / Malware Execution)
          </span>
        </p>
        <p className="text-xs text-slate-400">
          {context ||
            'Results shown here are heuristic pattern demonstrations designed for cybersecurity awareness training. They do not perform live binary sandboxing or real-time network malware detection.'}
        </p>
      </div>
    </div>
  );
}
