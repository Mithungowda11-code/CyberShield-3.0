import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from './webglUtils';

interface AmbientNetworkCanvasProps {
  className?: string;
  nodeCount?: number;
  enableParallax?: boolean;
}

interface NetworkNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  depth: number;
  isCyan: boolean;
}

export function AmbientNetworkCanvas({
  className = '',
  nodeCount = 34,
  enableParallax = true
}: AmbientNetworkCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [reduced, setReduced] = useState(() => prefersReducedMotion());

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (reduced) return;
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let width = Math.max(container.clientWidth, 320);
    let height = Math.max(container.clientHeight, 200);
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    // Scale node count gently on narrower viewports to stay smooth on ordinary laptops
    const effectiveCount = width < 640 ? Math.min(nodeCount, 18) : nodeCount;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(rect.width, 300);
      height = Math.max(rect.height, 180);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const nodes: NetworkNode[] = Array.from({ length: effectiveCount }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 18,
      vy: (Math.random() - 0.5) * 14,
      radius: 1.4 + (i % 3) * 0.65,
      depth: 0.4 + (i % 4) * 0.2,
      isCyan: i % 2 === 0
    }));

    let targetMouseX = 0;
    let targetMouseY = 0;
    let smoothMouseX = 0;
    let smoothMouseY = 0;

    const onPointerMove = (e: PointerEvent) => {
      if (!enableParallax || e.pointerType === 'touch') return;
      targetMouseX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      targetMouseY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    };

    if (enableParallax) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
    }

    const resizeObserver = new ResizeObserver(() => resize());
    resizeObserver.observe(container);

    let rafId = 0;
    let lastTime = performance.now();
    let isVisible = true;
    const linkThreshold = Math.min(165, Math.max(110, width * 0.14));

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries.some((entry) => entry.isIntersecting);
      },
      { threshold: 0.01 }
    );
    observer.observe(container);

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (isVisible) {
        const pAlpha = 1 - Math.exp(-dt * 4.5);
        smoothMouseX += (targetMouseX - smoothMouseX) * pAlpha;
        smoothMouseY += (targetMouseY - smoothMouseY) * pAlpha;

        ctx.clearRect(0, 0, width, height);

        // Update positions
        for (let i = 0; i < nodes.length; i++) {
          const n = nodes[i];
          n.x += n.vx * dt;
          n.y += n.vy * dt;

          if (n.x < -12) n.x = width + 12;
          else if (n.x > width + 12) n.x = -12;
          if (n.y < -12) n.y = height + 12;
          else if (n.y > height + 12) n.y = -12;
        }

        // Draw distance-faded blue/cyan connecting lines
        ctx.lineWidth = 0.9;
        for (let i = 0; i < nodes.length; i++) {
          const a = nodes[i];
          const ax = a.x + smoothMouseX * 18 * a.depth;
          const ay = a.y + smoothMouseY * 14 * a.depth;

          for (let j = i + 1; j < nodes.length; j++) {
            const b = nodes[j];
            const bx = b.x + smoothMouseX * 18 * b.depth;
            const by = b.y + smoothMouseY * 14 * b.depth;

            const dx = ax - bx;
            const dy = ay - by;
            const dist = Math.hypot(dx, dy);

            if (dist < linkThreshold) {
              const strength = 1 - dist / linkThreshold;
              const alpha = strength * 0.28;
              ctx.strokeStyle =
                a.isCyan && b.isCyan
                  ? `rgba(34, 211, 238, ${alpha.toFixed(3)})`
                  : `rgba(59, 130, 246, ${alpha.toFixed(3)})`;
              ctx.beginPath();
              ctx.moveTo(ax, ay);
              ctx.lineTo(bx, by);
              ctx.stroke();
            }
          }
        }

        // Draw glowing particles
        for (let i = 0; i < nodes.length; i++) {
          const n = nodes[i];
          const px = n.x + smoothMouseX * 18 * n.depth;
          const py = n.y + smoothMouseY * 14 * n.depth;

          // Subtle soft halo
          ctx.beginPath();
          ctx.arc(px, py, n.radius * 3.1, 0, Math.PI * 2);
          ctx.fillStyle = n.isCyan
            ? 'rgba(34, 211, 238, 0.11)'
            : 'rgba(59, 130, 246, 0.12)';
          ctx.fill();

          // Crisp core node
          ctx.beginPath();
          ctx.arc(px, py, n.radius, 0, Math.PI * 2);
          ctx.fillStyle = n.isCyan
            ? 'rgba(103, 232, 249, 0.85)'
            : 'rgba(96, 165, 250, 0.82)';
          ctx.fill();
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      observer.disconnect();
      if (enableParallax) {
        window.removeEventListener('pointermove', onPointerMove);
      }
    };
  }, [nodeCount, enableParallax, reduced]);

  if (reduced) {
    return (
      <div
        className={`pointer-events-none bg-gradient-to-br from-blue-950/25 via-transparent to-violet-950/20 ${className}`}
        aria-hidden="true"
      />
    );
  }

  return (
    <div
      ref={containerRef}
      className={`pointer-events-none overflow-hidden ${className}`}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
}
