import { useEffect, useRef, useState } from 'react';

export interface CustomCyberCursorProps {
  enabled?: boolean;
  enableParticles?: boolean;
  ringSize?: number;
  dotSize?: number;
}

interface TrailParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  age: number;
  life: number;
  color: string;
}

interface ClickPulse {
  x: number;
  y: number;
  age: number;
  duration: number;
  maxRadius: number;
}

const INTERACTIVE_SELECTOR = [
  'a',
  'button',
  '[role="button"]',
  '[role="menuitem"]',
  '[role="switch"]',
  '[role="tab"]',
  'summary',
  'label[for]',
  'input[type="checkbox"]',
  'input[type="radio"]',
  'input[type="submit"]',
  'input[type="button"]',
  '[data-cursor="interactive"]',
  '.cursor-pointer'
].join(', ');

const NATIVE_INPUT_SELECTOR = [
  'input:not([type="checkbox"]):not([type="radio"]):not([type="submit"]):not([type="button"]):not([type="file"])',
  'textarea',
  'select',
  '[contenteditable="true"]',
  '[data-native-cursor="true"]'
].join(', ');

const PARTICLE_COLORS = [
  '34, 211, 238', // cyan-400
  '56, 189, 248', // sky-400
  '59, 130, 246'  // electric-blue-500
];

const MAX_PARTICLES = 36;

export function CustomCyberCursor({
  enabled = true,
  enableParticles = true,
  ringSize = 34,
  dotSize = 6
}: CustomCyberCursorProps) {
  const [active, setActive] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);

  // Detect fine-pointer desktop capability & reduced-motion preference dynamically
  useEffect(() => {
    if (!enabled || typeof window === 'undefined') {
      setActive(false);
      return;
    }

    const finePointerMq = window.matchMedia('(pointer: fine)');
    const hoverMq = window.matchMedia('(hover: hover)');
    const reducedMotionMq = window.matchMedia('(prefers-reduced-motion: reduce)');

    const evaluateEligibility = () => {
      const eligible =
        finePointerMq.matches && hoverMq.matches && !reducedMotionMq.matches;
      setActive(eligible);
    };

    evaluateEligibility();

    finePointerMq.addEventListener('change', evaluateEligibility);
    hoverMq.addEventListener('change', evaluateEligibility);
    reducedMotionMq.addEventListener('change', evaluateEligibility);

    return () => {
      finePointerMq.removeEventListener('change', evaluateEligibility);
      hoverMq.removeEventListener('change', evaluateEligibility);
      reducedMotionMq.removeEventListener('change', evaluateEligibility);
    };
  }, [enabled]);

  useEffect(() => {
    const root = document.documentElement;
    if (!active) {
      root.classList.remove('cyber-cursor-active');
      return;
    }

    const canvas = canvasRef.current;
    const ringEl = ringRef.current;
    const dotEl = dotRef.current;
    if (!canvas || !ringEl || !dotEl) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let viewW = window.innerWidth;
    let viewH = window.innerHeight;

    const resizeCanvas = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      viewW = window.innerWidth;
      viewH = window.innerHeight;
      canvas.width = Math.floor(viewW * dpr);
      canvas.height = Math.floor(viewH * dpr);
      canvas.style.width = `${viewW}px`;
      canvas.style.height = `${viewH}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resizeCanvas();

    let mouseX = viewW * 0.5;
    let mouseY = viewH * 0.5;
    let ringX = mouseX;
    let ringY = mouseY;
    let lastParticleX = mouseX;
    let lastParticleY = mouseY;

    let visible = false;
    let isNativeInput = false;
    let isHovering = false;
    let isPressed = false;
    let isTouchSession = false;

    let currentRingScale = 1;
    let currentDotScale = 1;

    const particles: TrailParticle[] = [];
    const pulses: ClickPulse[] = [];

    let rafId = 0;
    let lastTime = performance.now();

    const syncCursorClass = (shouldHideNative: boolean) => {
      if (shouldHideNative) {
        root.classList.add('cyber-cursor-active');
      } else {
        root.classList.remove('cyber-cursor-active');
      }
    };

    syncCursorClass(true);

    const applyVisibility = () => {
      const showCustom = visible && !isNativeInput && !isTouchSession;
      const opacity = showCustom ? '1' : '0';
      if (ringEl.style.opacity !== opacity) ringEl.style.opacity = opacity;
      if (dotEl.style.opacity !== opacity) dotEl.style.opacity = opacity;
    };

    const updateElementStates = (target: EventTarget | null) => {
      if (!(target instanceof Element)) {
        isNativeInput = false;
        isHovering = false;
        return;
      }

      const nativeEl = target.closest(NATIVE_INPUT_SELECTOR);
      if (nativeEl) {
        isNativeInput = true;
        isHovering = false;
        return;
      }

      isNativeInput = false;
      isHovering = Boolean(target.closest(INTERACTIVE_SELECTOR));
    };

    const spawnParticles = (x: number, y: number, dx: number, dy: number) => {
      if (!enableParticles || isNativeInput || isTouchSession) return;
      const speed = Math.hypot(dx, dy);
      if (speed < 3.5) return;

      const count = speed > 22 ? 2 : 1;
      for (let i = 0; i < count; i++) {
        if (particles.length >= MAX_PARTICLES) {
          particles.shift();
        }
        const angle = Math.atan2(dy, dx) + Math.PI + (Math.random() - 0.5) * 1.1;
        const drift = 10 + Math.random() * 22;
        particles.push({
          x: x + (Math.random() - 0.5) * 4,
          y: y + (Math.random() - 0.5) * 4,
          vx: Math.cos(angle) * drift,
          vy: Math.sin(angle) * drift,
          radius: 1.4 + Math.random() * 1.5,
          age: 0,
          life: 0.28 + Math.random() * 0.14,
          color: PARTICLE_COLORS[Math.floor(Math.random() * PARTICLE_COLORS.length)]
        });
      }
    };

    const renderFrame = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      // Time-normalized smooth trailing interpolation for the outer ring
      const followAlpha = 1 - Math.exp(-dt * 20);
      ringX += (mouseX - ringX) * followAlpha;
      ringY += (mouseY - ringY) * followAlpha;

      const targetRingScale = isPressed ? 0.82 : isHovering ? 1.58 : 1;
      const targetDotScale = isPressed ? 1.25 : isHovering ? 0.8 : 1;
      const scaleAlpha = 1 - Math.exp(-dt * 22);
      currentRingScale += (targetRingScale - currentRingScale) * scaleAlpha;
      currentDotScale += (targetDotScale - currentDotScale) * scaleAlpha;

      // Sync exact dot position and trailing ring position
      dotEl.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%) scale(${currentDotScale.toFixed(3)})`;
      ringEl.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%) scale(${currentRingScale.toFixed(3)})`;

      if (isHovering) {
        ringEl.dataset.state = isPressed ? 'pressed' : 'hover';
      } else {
        ringEl.dataset.state = isPressed ? 'pressed' : 'idle';
      }

      applyVisibility();

      // Clear & draw particle trail + click pulses on canvas
      ctx.clearRect(0, 0, viewW, viewH);

      if (particles.length > 0 || pulses.length > 0) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';

        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.age += dt;
          if (p.age >= p.life) {
            particles.splice(i, 1);
            continue;
          }
          const t = p.age / p.life;
          const alpha = (1 - t) * (1 - t) * 0.72;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vx *= 0.94;
          p.vy *= 0.94;

          const r = p.radius * (1 - t * 0.45);
          // Soft outer glow
          ctx.beginPath();
          ctx.arc(p.x, p.y, r * 2.4, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${p.color}, ${(alpha * 0.28).toFixed(3)})`;
          ctx.fill();

          // Crisp luminous core
          ctx.beginPath();
          ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${p.color}, ${alpha.toFixed(3)})`;
          ctx.fill();
        }

        for (let i = pulses.length - 1; i >= 0; i--) {
          const pulse = pulses[i];
          pulse.age += dt;
          if (pulse.age >= pulse.duration) {
            pulses.splice(i, 1);
            continue;
          }
          const t = pulse.age / pulse.duration;
          const eased = 1 - Math.pow(1 - t, 3);
          const radius = 8 + (pulse.maxRadius - 8) * eased;
          const alpha = (1 - t) * 0.9;

          // Electric-blue expanding click ripple fill + stroke
          ctx.beginPath();
          ctx.arc(pulse.x, pulse.y, radius, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(37, 99, 235, ${((1 - t) * 0.14).toFixed(3)})`;
          ctx.fill();
          ctx.strokeStyle = `rgba(59, 130, 246, ${alpha.toFixed(3)})`;
          ctx.lineWidth = Math.max(1, 2.4 * (1 - t));
          ctx.stroke();

          // Secondary inner neon cyan shockwave ring
          if (t < 0.78) {
            const innerT = t / 0.78;
            const innerR = 4 + (pulse.maxRadius * 0.68 - 4) * (1 - Math.pow(1 - innerT, 2));
            ctx.beginPath();
            ctx.arc(pulse.x, pulse.y, innerR, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(34, 211, 238, ${((1 - innerT) * 0.75).toFixed(3)})`;
            ctx.lineWidth = 1.5;
            ctx.stroke();
          }
        }

        ctx.restore();
      }

      const ringSettled =
        Math.hypot(mouseX - ringX, mouseY - ringY) < 0.12 &&
        Math.abs(targetRingScale - currentRingScale) < 0.004 &&
        Math.abs(targetDotScale - currentDotScale) < 0.004;

      if (ringSettled && particles.length === 0 && pulses.length === 0) {
        ringX = mouseX;
        ringY = mouseY;
        currentRingScale = targetRingScale;
        currentDotScale = targetDotScale;
        dotEl.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%) scale(${currentDotScale.toFixed(3)})`;
        ringEl.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%) scale(${currentRingScale.toFixed(3)})`;
        rafId = 0;
        return;
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    const wakeLoop = () => {
      if (!rafId) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') {
        isTouchSession = true;
        visible = false;
        syncCursorClass(false);
        applyVisibility();
        return;
      }

      if (isTouchSession && e.pointerType === 'mouse') {
        isTouchSession = false;
        syncCursorClass(true);
      }

      const prevX = mouseX;
      const prevY = mouseY;
      mouseX = e.clientX;
      mouseY = e.clientY;

      if (!visible) {
        ringX = mouseX;
        ringY = mouseY;
        lastParticleX = mouseX;
        lastParticleY = mouseY;
        visible = true;
      }

      updateElementStates(e.target);

      // Immediate 1:1 central dot sync without waiting for next rAF tick
      dotEl.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%) scale(${currentDotScale.toFixed(3)})`;
      applyVisibility();

      const moveDist = Math.hypot(mouseX - lastParticleX, mouseY - lastParticleY);
      if (moveDist >= 5) {
        spawnParticles(mouseX, mouseY, mouseX - prevX, mouseY - prevY);
        lastParticleX = mouseX;
        lastParticleY = mouseY;
      }

      wakeLoop();
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'touch') {
        isTouchSession = true;
        visible = false;
        syncCursorClass(false);
        applyVisibility();
        return;
      }

      mouseX = e.clientX;
      mouseY = e.clientY;
      isPressed = true;
      updateElementStates(e.target);

      if (!isNativeInput && !isTouchSession) {
        pulses.push({
          x: mouseX,
          y: mouseY,
          age: 0,
          duration: 0.36,
          maxRadius: isHovering ? 50 : 40
        });
      }

      wakeLoop();
    };

    const onPointerUp = () => {
      if (!isPressed) return;
      isPressed = false;
      wakeLoop();
    };

    const onMouseLeaveDocument = () => {
      visible = false;
      isPressed = false;
      applyVisibility();
    };

    const onTouchStart = () => {
      isTouchSession = true;
      visible = false;
      syncCursorClass(false);
      applyVisibility();
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('blur', onMouseLeaveDocument);
    document.addEventListener('mouseleave', onMouseLeaveDocument);
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('resize', resizeCanvas, { passive: true });

    return () => {
      syncCursorClass(false);
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('blur', onMouseLeaveDocument);
      document.removeEventListener('mouseleave', onMouseLeaveDocument);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, [active, enableParticles]);

  if (!active) return null;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden select-none"
      aria-hidden="true"
    >
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0 w-full h-full"
      />

      {/* Smooth trailing outer ring */}
      <div
        ref={ringRef}
        data-state="idle"
        style={{
          width: `${ringSize}px`,
          height: `${ringSize}px`,
          opacity: 0
        }}
        className="cyber-cursor-ring pointer-events-none fixed top-0 left-0 rounded-full will-change-transform"
      />

      {/* Exact mouse-synchronized glowing cyan central dot */}
      <div
        ref={dotRef}
        style={{
          width: `${dotSize}px`,
          height: `${dotSize}px`,
          opacity: 0
        }}
        className="cyber-cursor-dot pointer-events-none fixed top-0 left-0 rounded-full will-change-transform"
      />
    </div>
  );
}
