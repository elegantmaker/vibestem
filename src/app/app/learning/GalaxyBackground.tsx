'use client';

import { useEffect, useRef } from 'react';

/**
 * Animated galaxy canvas — the spiral-arm texture + twinkling star layer
 * that sit behind the whole Learning page.
 *
 * This file is the same code that used to live inline inside
 * `LearningClient.tsx` — moved out unchanged.
 */
export function GalaxyBackground() {
  const galaxyRef = useRef<HTMLCanvasElement | null>(null);
  const twinkleRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const cv = galaxyRef.current;
    if (!cv) return;

    const draw = () => {
      const maxDim = Math.max(window.innerWidth, window.innerHeight);
      const size = Math.min(2200, Math.round(maxDim * 1.5));
      cv.width = size;
      cv.height = size;
      const ctx = cv.getContext('2d');
      if (!ctx) return;

      const W = size, H = size, cx = W / 2, cy = H / 2;
      ctx.clearRect(0, 0, W, H);

      const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, W * 0.38);
      core.addColorStop(0, 'rgba(130, 220, 255, .22)');
      core.addColorStop(0.35, 'rgba(84, 120, 255, .09)');
      core.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = core;
      ctx.fillRect(0, 0, W, H);

      const blobs = [
        { x: 0.42, y: 0.42, r: 0.22, c: 'rgba(84, 242, 223, .10)' },
        { x: 0.60, y: 0.58, r: 0.24, c: 'rgba(169, 138, 255, .12)' },
        { x: 0.50, y: 0.50, r: 0.30, c: 'rgba(60, 120, 220, .08)' }
      ];
      for (const b of blobs) {
        const g = ctx.createRadialGradient(W * b.x, H * b.y, 0, W * b.x, H * b.y, W * b.r);
        g.addColorStop(0, b.c);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
      }

      const arms = 4;
      const count = 1100;
      for (let i = 0; i < count; i++) {
        const arm = i % arms;
        const t = Math.pow(Math.random(), 0.62);
        const r = t * W * 0.42;
        const base = arm * ((Math.PI * 2) / arms);
        const spiral = (r / (W * 0.42)) * 2.4;
        const ang = base + spiral + (Math.random() - 0.5) * 0.4;
        const x = cx + Math.cos(ang) * r + (Math.random() - 0.5) * 8;
        const y = cy + Math.sin(ang) * r + (Math.random() - 0.5) * 8;
        const hue = 175 + (r / (W * 0.42)) * 90;
        const alpha = 0.55 - (r / (W * 0.42)) * 0.38;
        const dot = 0.55 + Math.random() * 1.35;
        ctx.fillStyle = `hsla(${hue}, 92%, 76%, ${Math.max(alpha, 0.08)})`;
        ctx.beginPath();
        ctx.arc(x, y, dot, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = 0; i < 650; i++) {
        const x = Math.random() * W;
        const y = Math.random() * H;
        const dot = Math.random() * 1.05 + 0.2;
        ctx.fillStyle = `rgba(215, 232, 255, ${0.22 + Math.random() * 0.35})`;
        ctx.beginPath();
        ctx.arc(x, y, dot, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    draw();
    const onResize = () => draw();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    const cv = twinkleRef.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let W = 0, H = 0;
    let stars: { x: number; y: number; r: number; a: number; sp: number; ph: number }[] = [];

    const resize = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      stars = Array.from({ length: 140 }, () => ({
        x: Math.random() * W,
        y: Math.random() * H,
        r: Math.random() * 1.1 + 0.25,
        a: Math.random() * 0.55 + 0.15,
        sp: Math.random() * 0.9 + 0.3,
        ph: Math.random() * Math.PI * 2
      }));
    };
    resize();
    window.addEventListener('resize', resize);

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    let last = 0;

    const loop = (t: number) => {
      if (t - last > 33) {
        last = t;
        ctx.clearRect(0, 0, W, H);
        for (const s of stars) {
          const tw = 0.5 + 0.5 * Math.sin(t * 0.0012 * s.sp + s.ph);
          ctx.globalAlpha = 0.3 + 0.7 * tw * s.a;
          ctx.fillStyle = 'rgba(200, 226, 255, 1)';
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      if (!reduce) raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <div className="vl-galaxy" aria-hidden="true">
      <canvas ref={galaxyRef} className="vl-galaxy-spin" />
      <canvas ref={twinkleRef} className="vl-galaxy-twinkle" />
    </div>
  );
}