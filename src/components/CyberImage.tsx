import { ShieldCheck } from 'lucide-react';
import { useState } from 'react';

interface CyberImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function CyberImage({ src, alt, className = '', fallbackTitle }: CyberImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#0B1426] via-[#0E1B33] to-[#08101E] text-slate-300 p-6 ${className}`}
        role="img"
        aria-label={alt}
      >
        <ShieldCheck className="w-10 h-10 text-cyan-400 mb-3" />
        <span className="text-sm font-medium text-slate-200 text-center">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
