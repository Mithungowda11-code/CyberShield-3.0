import { motion, useReducedMotion } from 'motion/react';
import { ButtonHTMLAttributes, PointerEvent, ReactNode, useRef, useState } from 'react';

export interface MagneticButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'ghost';
  magneticStrength?: number;
  className?: string;
}

export function MagneticButton({
  children,
  variant = 'primary',
  magneticStrength = 0.24,
  className = '',
  disabled,
  onPointerMove,
  onPointerLeave,
  ...rest
}: MagneticButtonProps) {
  const reduced = useReducedMotion();
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handlePointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    onPointerMove?.(e);
    if (disabled || reduced) return;
    if (typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches) {
      return;
    }
    const el = btnRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    const maxShift = 8;
    setOffset({
      x: Math.max(-maxShift, Math.min(maxShift, dx * magneticStrength)),
      y: Math.max(-maxShift, Math.min(maxShift, dy * magneticStrength))
    });
  };

  const handlePointerLeave = (e: PointerEvent<HTMLButtonElement>) => {
    onPointerLeave?.(e);
    if (offset.x !== 0 || offset.y !== 0) {
      setOffset({ x: 0, y: 0 });
    }
  };

  const variantClasses =
    variant === 'primary'
      ? 'bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-500 hover:from-blue-500 hover:via-blue-400 hover:to-cyan-400 text-white border border-cyan-300/30 glow-accent shadow-[0_0_24px_-6px_rgba(37,99,235,0.65)]'
      : variant === 'secondary'
        ? 'border border-slate-700/90 bg-[#080D1C]/85 hover:border-cyan-400/60 hover:bg-slate-900/90 text-slate-200 hover:text-white hover:shadow-[0_0_20px_-6px_rgba(34,211,238,0.35)]'
        : 'text-slate-300 hover:text-white hover:bg-slate-800/60';

  return (
    <motion.button
      ref={btnRef}
      disabled={disabled}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      animate={
        reduced
          ? undefined
          : {
              x: offset.x,
              y: offset.y
            }
      }
      whileHover={disabled || reduced ? undefined : { scale: 1.02 }}
      whileTap={disabled || reduced ? undefined : { scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 360, damping: 24, mass: 0.5 }}
      className={`relative inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors duration-150 cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed whitespace-nowrap shrink-0 ${variantClasses} ${className}`}
      {...(rest as Record<string, unknown>)}
    >
      {children}
    </motion.button>
  );
}
