'use client';
import React, { useEffect, useRef } from 'react';
import { Calculator, Cpu, Atom } from 'lucide-react';

interface Nucleon {
  bx: number;
  by: number;
  bz: number;
  kind: 'proton' | 'neutron' | 'accent';
  phase: number;
}
interface OrbitRing {
  rx: number;
  ry: number;
  tiltX: number;
  tiltY: number;
  tiltZ: number;
  speed: number;
  phase: number;
  trailSpan: number;
  rgb: string;
  coreRgb: string;
}
interface Spark {
  a: number; // angle
  r: number; // radius fraction
  spd: number;
  tw: number; // twinkle phase
  size: number;
}

export function HeroVisual() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const size = 600; // larger canvas
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let mx = 0;
    let my = 0;
    let smx = 0;
    let smy = 0;
    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      mx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      my = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    const onPointerLeave = () => {
      mx = 0;
      my = 0;
    };
    canvas.addEventListener('pointermove', onPointerMove, { passive: true });
    canvas.addEventListener('pointerleave', onPointerLeave);

    // ---- Nucleus: bigger + more nucleons ----
    const nucleons: Nucleon[] = [];
    const total = 46;
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < total; i++) {
      const y = 1 - (i / (total - 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = golden * i;
      const shell = i < 8 ? 0.34 : 0.88;
      const kind: Nucleon['kind'] =
        i % 9 === 0 ? 'accent' : i % 2 === 0 ? 'proton' : 'neutron';
      nucleons.push({
        bx: Math.cos(theta) * r * shell,
        by: y * shell,
        bz: Math.sin(theta) * r * shell,
        kind,
        phase: i * 0.61,
      });
    }

    // ---- Orbits: scaled up, 5 paths for richness ----
    const orbits: OrbitRing[] = [
      { rx: 282, ry: 96,  tiltX: 0.46,  tiltY: 0.22,  tiltZ: -0.36, speed: 1.25,  phase: 0.3, trailSpan: 1.6,  rgb: '56, 189, 248',  coreRgb: '224, 242, 254' },
      { rx: 262, ry: 88,  tiltX: -0.64, tiltY: 0.72,  tiltZ: 0.48,  speed: -1.05, phase: 2.0, trailSpan: 1.5,  rgb: '168, 85, 247',  coreRgb: '243, 232, 255' },
      { rx: 244, ry: 82,  tiltX: 1.06,  tiltY: -0.4,  tiltZ: 0.16,  speed: 0.92,  phase: 3.8, trailSpan: 1.4,  rgb: '99, 102, 241',  coreRgb: '224, 231, 255' },
      { rx: 296, ry: 100, tiltX: -0.94, tiltY: -0.56, tiltZ: -0.74, speed: -0.78, phase: 5.2, trailSpan: 1.5,  rgb: '34, 211, 238',  coreRgb: '236, 254, 255' },
      { rx: 226, ry: 74,  tiltX: 0.2,   tiltY: 1.1,   tiltZ: 0.05,  speed: 1.6,   phase: 1.1, trailSpan: 1.25, rgb: '236, 72, 153',  coreRgb: '255, 228, 230' },
    ];

    // ---- Quantum sparks drifting around the field ----
    const sparks: Spark[] = Array.from({ length: 26 }, (_, i) => ({
      a: (i * 137.5 * Math.PI) / 180,
      r: 0.32 + ((i * 53) % 100) / 100 * 0.62,
      spd: 0.12 + ((i * 31) % 100) / 100 * 0.32,
      tw: i * 0.9,
      size: 0.8 + ((i * 17) % 100) / 100 * 1.6,
    }));

    const rot3 = (x: number, y: number, z: number, ax: number, ay: number, az: number) => {
      const cx = Math.cos(ax), sx = Math.sin(ax);
      const y1 = y * cx - z * sx;
      const z1 = y * sx + z * cx;
      const cy = Math.cos(ay), sy = Math.sin(ay);
      const x2 = x * cy + z1 * sy;
      const z2 = -x * sy + z1 * cy;
      const cz = Math.cos(az), sz = Math.sin(az);
      const x3 = x2 * cz - y1 * sz;
      const y3 = x2 * sz + y1 * cz;
      return { x: x3, y: y3, z: z2 };
    };
    const proj3 = (x: number, y: number, z: number, ox: number, oy: number) => {
      const fov = 820;
      const s = fov / Math.max(220, fov - z);
      return { x: ox + x * s, y: oy + y * s, z, s };
    };
    const evalOrbit = (
      orb: OrbitRing, angle: number, t: number, gX: number, gY: number, cx: number, cy: number
    ) => {
      const lx = Math.cos(angle) * orb.rx;
      const ly = Math.sin(angle) * orb.ry;
      const r1 = rot3(lx, ly, 0, orb.tiltX, orb.tiltY + t * 0.16, orb.tiltZ);
      const r2 = rot3(r1.x, r1.y, r1.z, gX, gY, 0);
      return proj3(r2.x, r2.y, r2.z, cx, cy);
    };
    // depth 0..1 -> back dim, front bright
    const depthAt = (z: number) => {
      const d = (z + 300) / 600;
      return Math.max(0.16, Math.min(1, d));
    };

    const t0 = performance.now();
    let rafId = 0;

    const render = (now: number) => {
      const t = reducedMotion ? 1.8 : (now - t0) * 0.001;
      smx += (mx - smx) * 0.07;
      smy += (my - smy) * 0.07;
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, size, size);
      const cx = size * 0.5 + smx * 14;
      const cy = size * 0.5 + smy * 14;
      const gX = smy * 0.28;
      const gY = smx * 0.34;

      // ---- Ambient field glow (reaches canvas edges) ----
      const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, size * 0.5);
      glow.addColorStop(0, 'rgba(56, 189, 248, 0.34)');
      glow.addColorStop(0.28, 'rgba(129, 140, 248, 0.20)');
      glow.addColorStop(0.55, 'rgba(34, 211, 238, 0.09)');
      glow.addColorStop(0.82, 'rgba(99, 102, 241, 0.04)');
      glow.addColorStop(1, 'rgba(2, 6, 23, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, size * 0.5, 0, Math.PI * 2);
      ctx.fill();

      // (giant calibration ring + ticks removed per request)

      // ---- Orbital guide rings (the atom's own paths) ----
      const samples = 130;
      for (const orb of orbits) {
        ctx.beginPath();
        for (let i = 0; i <= samples; i++) {
          const ang = (i / samples) * Math.PI * 2;
          const p = evalOrbit(orb, ang, t, gX, gY, cx, cy);
          if (i === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        ctx.closePath();
        ctx.strokeStyle = `rgba(${orb.rgb}, 0.14)`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // ---- Quantum sparks ----
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const sp of sparks) {
        const ang = sp.a + t * sp.spd;
        const rr = sp.r * size * 0.46;
        const x = cx + Math.cos(ang) * rr;
        const y = cy + Math.sin(ang) * rr * 0.78;
        const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 2.4 + sp.tw));
        ctx.fillStyle = `rgba(186, 230, 253, ${tw * 0.6})`;
        ctx.beginPath();
        ctx.arc(x, y, sp.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // ---- 3D Nucleus cluster (bigger) ----
      const pulse = 1 + Math.sin(t * 2.5) * 0.05;
      const clusterR = 56 * pulse;
      const nRx = 0.42 + Math.cos(t * 0.45) * 0.16 + smy * 0.35;
      const nRy = t * 0.72 + smx * 0.45;
      const sortedNucs = nucleons
        .map((n) => {
          const w = 1 + Math.sin(t * 3.4 + n.phase) * 0.05;
          const rPos = rot3(
            n.bx * clusterR * w, n.by * clusterR * w, n.bz * clusterR * w,
            nRx, nRy, t * 0.25
          );
          return { ...n, ...proj3(rPos.x, rPos.y, rPos.z, cx, cy) };
        })
        .sort((a, b) => a.z - b.z);

      for (const n of sortedNucs) {
        const r = Math.max(6.5, 10.8 * n.s);
        const g = ctx.createRadialGradient(n.x - r * 0.35, n.y - r * 0.35, r * 0.08, n.x, n.y, r);
        if (n.kind === 'accent') {
          g.addColorStop(0, '#ffffff');
          g.addColorStop(0.45, '#c084fc');
          g.addColorStop(1, '#581c87');
        } else if (n.kind === 'proton') {
          g.addColorStop(0, '#e0f2fe');
          g.addColorStop(0.45, '#38bdf8');
          g.addColorStop(1, '#1e3a8a');
        } else {
          g.addColorStop(0, '#ede9fe');
          g.addColorStop(0.5, '#818cf8');
          g.addColorStop(1, '#3730a3');
        }
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // ---- Additive bloom: core flare, rim, comet wakes, electron heads ----
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // hot white energy core
      const flare = ctx.createRadialGradient(cx, cy, 2, cx, cy, 120);
      flare.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
      flare.addColorStop(0.22, 'rgba(125, 211, 252, 0.42)');
      flare.addColorStop(0.55, 'rgba(129, 140, 248, 0.16)');
      flare.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = flare;
      ctx.beginPath();
      ctx.arc(cx, cy, 120, 0, Math.PI * 2);
      ctx.fill();

      // glowing nucleus rim
      ctx.shadowColor = 'rgba(56, 189, 248, 0.9)';
      ctx.shadowBlur = 26;
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.55)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(cx, cy, clusterR * 1.18, 0, Math.PI * 2);
      ctx.stroke();
      ctx.shadowBlur = 0;

      for (const orb of orbits) {
        const headAng = t * orb.speed + orb.phase;
        const dir = Math.sign(orb.speed || 1);
        const steps = 52;
        for (let i = steps; i > 0; i--) {
          const fA = i / steps;
          const fB = (i - 1) / steps;
          const pA = evalOrbit(orb, headAng - dir * fA * orb.trailSpan, t, gX, gY, cx, cy);
          const pB = evalOrbit(orb, headAng - dir * fB * orb.trailSpan, t, gX, gY, cx, cy);
          const weight = Math.pow(1 - fA, 1.45);
          const depth = depthAt(pA.z);
          const strokeW = Math.max(0.8, 6.0 * weight * pB.s * depth);
          ctx.strokeStyle = `rgba(${orb.rgb}, ${(weight * 0.6 * depth).toFixed(3)})`;
          ctx.lineWidth = strokeW * 2.1;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(pA.x, pA.y);
          ctx.lineTo(pB.x, pB.y);
          ctx.stroke();
          ctx.strokeStyle = `rgba(${orb.coreRgb}, ${(weight * 0.92 * depth).toFixed(3)})`;
          ctx.lineWidth = strokeW * 0.72;
          ctx.beginPath();
          ctx.moveTo(pA.x, pA.y);
          ctx.lineTo(pB.x, pB.y);
          ctx.stroke();
        }
        const head = evalOrbit(orb, headAng, t, gX, gY, cx, cy);
        const r = Math.max(5.2, 7.2 * head.s);
        const hd = depthAt(head.z);
        ctx.shadowColor = `rgba(${orb.rgb}, 0.95)`;
        ctx.shadowBlur = 22 * hd;
        const eGlow = ctx.createRadialGradient(head.x, head.y, 0.5, head.x, head.y, r * 4.4);
        eGlow.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
        eGlow.addColorStop(0.3, `rgba(${orb.rgb}, 0.78)`);
        eGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = eGlow;
        ctx.beginPath();
        ctx.arc(head.x, head.y, r * 4.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        // cross sparkle on head
        ctx.strokeStyle = `rgba(${orb.coreRgb}, ${0.7 * hd})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(head.x - r * 2.4, head.y);
        ctx.lineTo(head.x + r * 2.4, head.y);
        ctx.moveTo(head.x, head.y - r * 2.4);
        ctx.lineTo(head.x, head.y + r * 2.4);
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(head.x, head.y, r * 0.78, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      if (!reducedMotion) {
        rafId = requestAnimationFrame(render);
      }
    };
    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  return (
    <div className="relative mx-auto flex aspect-square w-full max-w-[440px] items-center justify-center self-center lg:max-w-[480px]">
      <style>{`
        @keyframes auraPulse {
          0%,100% { opacity:.7; transform:translate(-50%,-50%) scale(1); }
          50%     { opacity:1;  transform:translate(-50%,-50%) scale(1.06); }
        }
        @keyframes tileFloat {
          0%,100% { transform: translateY(0) rotate(0deg); }
          50%     { transform: translateY(-12px) rotate(1.5deg); }
        }
      `}</style>

      {/* ---- page-wide aura (bleeds outside the column) ---- */}
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[150%] w-[150%] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[44px]"
        style={{
          background:
            'radial-gradient(circle at center, rgba(56,189,248,0.20), rgba(129,140,248,0.12) 38%, rgba(34,211,238,0.06) 58%, transparent 74%)',
          animation: 'auraPulse 7s ease-in-out infinite',
        }}
      />
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 -z-20 h-[240%] w-[240%] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[90px]"
        style={{
          background:
            'radial-gradient(circle at center, rgba(99,102,241,0.12), rgba(14,165,233,0.05) 45%, transparent 68%)',
        }}
      />

      <canvas
        ref={canvasRef}
        className="block h-full w-full"
        aria-label="3D atomic structure with orbiting electrons"
      />

      {/* floating subject tiles — slow staggered drift, atom untouched */}
      <div
        className="pointer-events-none absolute left-2 top-10 flex h-12 w-12 items-center justify-center rounded-xl border border-sky-400/30 bg-slate-950/70 text-sky-300 shadow-[0_0_28px_rgba(56,189,248,0.22)] backdrop-blur-md"
        style={{ animation: 'tileFloat 6.5s ease-in-out infinite' }}
      >
        <Calculator size={20} strokeWidth={1.9} />
      </div>
      <div
        className="pointer-events-none absolute right-3 top-28 flex h-12 w-12 items-center justify-center rounded-xl border border-indigo-400/30 bg-slate-950/70 text-indigo-300 shadow-[0_0_28px_rgba(129,140,248,0.22)] backdrop-blur-md"
        style={{ animation: 'tileFloat 7.5s ease-in-out infinite', animationDelay: '1.1s' }}
      >
        <Cpu size={20} strokeWidth={1.9} />
      </div>
      <div
        className="pointer-events-none absolute bottom-12 left-28 flex h-12 w-12 items-center justify-center rounded-xl border border-cyan-400/30 bg-slate-950/70 text-cyan-300 shadow-[0_0_28px_rgba(34,211,238,0.22)] backdrop-blur-md"
        style={{ animation: 'tileFloat 8.5s ease-in-out infinite', animationDelay: '2.2s' }}
      >
        <Atom size={20} strokeWidth={1.9} />
      </div>
    </div>
  );
}