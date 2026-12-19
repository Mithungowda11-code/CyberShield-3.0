import { motion, useReducedMotion } from 'motion/react';
import { PointerEvent, ReactNode, useState } from 'react';

interface GlassTiltCardProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
}

export function GlassTiltCard({ children, className = '', onClick }: GlassTiltCardProps) {
  const reduced = useReducedMotion();
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 5,
      ry: (px - 0.5) * 6,
      gx: px * 100,
      gy: py * 100,
      active: true
    });
  };

  const handlePointerLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  };

  return (
    <motion.div
      data-cursor="interactive"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={onClick}
      style={{
        transformStyle: 'preserve-3d',
        transform: reduced
          ? undefined
          : `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateY(${tilt.active ? -3 : 0}px) translateZ(0)`
      }}
      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
      className={`relative glass-panel rounded-xl transition-all duration-200 ${
        tilt.active
          ? 'border-cyan-400/55 shadow-[0_16px_42px_-12px_rgba(34,211,238,0.34),0_0_20px_-8px_rgba(59,130,246,0.45)]'
          : 'hover:border-cyan-500/35'
      } ${className}`}
    >
      {!reduced && (
        <div
          className="pointer-events-none absolute inset-0 rounded-xl opacity-0 transition-opacity duration-200"
          style={{
            opacity: tilt.active ? 1 : 0,
            background: `radial-gradient(360px circle at ${tilt.gx}% ${tilt.gy}%, rgba(56, 189, 248, 0.12), rgba(139, 92, 246, 0.05) 45%, transparent 72%)`
          }}
          aria-hidden="true"
        />
      )}
      <div className="relative z-10 h-full">{children}</div>
    </motion.div>
  );
}
