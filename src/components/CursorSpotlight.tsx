import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from './three/webglUtils';

export function CursorSpotlight() {
  const spotRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    if (typeof window === 'undefined') return;
    const isTouch = window.matchMedia('(pointer: coarse)').matches;
    if (isTouch) return;

    const el = spotRef.current;
    if (!el) return;

    let rafId = 0;
    let targetX = window.innerWidth * 0.5;
    let targetY = window.innerHeight * 0.25;

    const update = () => {
      rafId = 0;
      el.style.transform = `translate3d(${targetX - 320}px, ${targetY - 320}px, 0)`;
    };

    const onPointerMove = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (!rafId) {
        rafId = requestAnimationFrame(update);
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    >
      <div
        ref={spotRef}
        className="w-[640px] h-[640px] rounded-full opacity-55 will-change-transform"
        style={{
          background:
            'radial-gradient(circle, rgba(37,99,235,0.13) 0%, rgba(34,211,238,0.07) 32%, rgba(139,92,246,0.05) 58%, transparent 74%)'
        }}
      />
    </div>
  );
}
