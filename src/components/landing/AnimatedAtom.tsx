'use client';

import React, { useEffect, useRef } from 'react';

interface Nucleon {
  bx: number;
  by: number;
  bz: number;
  kind: 'proton' | 'neutron' | 'highlight';
  phase: number;
}

interface OrbitSpec {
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

export default function AnimatedAtom() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const size = 440;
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

    // 3D proton & neutron cluster (matching the clustered core look)
    const nucleons: Nucleon[] = [];
    const total = 30;
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < total; i++) {
      const y = 1 - (i / (total - 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = golden * i;
      const scale = i < 6 ? 0.34 : 0.82;
      const kind: Nucleon['kind'] =
        i % 7 === 0 ? 'highlight' : i % 2 === 0 ? 'proton' : 'neutron';
      nucleons.push({
        bx: Math.cos(theta) * r * scale,
        by: y * scale,
        bz: Math.sin(theta) * r * scale,
        kind,
        phase: i * 0.65,
      });
    }

    // Multi-plane 3D orbits with long glowing comet wakes (cyan, electric blue, violet/magenta)
    const orbits: OrbitSpec[] = [
      {
        rx: 176,
        ry: 62,
        tiltX: 0.48,
        tiltY: 0.24,
        tiltZ: -0.42,
        speed: 1.35,
        phase: 0.4,
        trailSpan: 1.45,
        rgb: '56, 189, 248',
        coreRgb: '224, 242, 254',
      },
      {
        rx: 166,
        ry: 58,
        tiltX: -0.66,
        tiltY: 0.72,
        tiltZ: 0.54,
        speed: -1.12,
        phase: 2.1,
        trailSpan: 1.35,
        rgb: '192, 132, 252',
        coreRgb: '250, 245, 255',
      },
      {
        rx: 154,
        ry: 52,
        tiltX: 1.08,
        tiltY: -0.42,
        tiltZ: 0.18,
        speed: 0.98,
        phase: 3.9,
        trailSpan: 1.25,
        rgb: '129, 140, 248',
        coreRgb: '238, 242, 255',
      },
      {
        rx: 184,
        ry: 64,
        tiltX: -0.95,
        tiltY: -0.56,
        tiltZ: -0.78,
        speed: -0.84,
        phase: 5.3,
        trailSpan: 1.3,
        rgb: '34, 211, 238',
        coreRgb: '236, 254, 255',
      },
    ];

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
      const fov = 700;
      const s = fov / Math.max(200, fov - z);
      return { x: ox + x * s, y: oy + y * s, z, s };
    };

    const evalOrbitPoint = (
      orb: OrbitSpec,
      angle: number,
      t: number,
      gTiltX: number,
      gTiltY: number,
      cx: number,
      cy: number
    ) => {
      const lx = Math.cos(angle) * orb.rx;
      const ly = Math.sin(angle) * orb.ry;
      const r1 = rot3(lx, ly, 0, orb.tiltX, orb.tiltY + t * 0.16, orb.tiltZ);
      const r2 = rot3(r1.x, r1.y, r1.z, gTiltX, gTiltY, 0);
      return proj3(r2.x, r2.y, r2.z, cx, cy);
    };

    const t0 = performance.now();
    let rafId = 0;

    const render = (now: number) => {
      const t = reducedMotion ? 1.8 : (now - t0) * 0.001;
      smx += (mx - smx) * 0.07;
      smy += (my - smy) * 0.07;

      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, size, size);

      const cx = size * 0.5 + smx * 10;
      const cy = size * 0.5 + smy * 10;
      const gTiltX = smy * 0.28;
      const gTiltY = smx * 0.34;

      // 1. Deep radial energy field
      const fieldGlow = ctx.createRadialGradient(cx, cy, 6, cx, cy, 210);
      fieldGlow.addColorStop(0, 'rgba(96, 165, 250, 0.34)');
      fieldGlow.addColorStop(0.35, 'rgba(139, 92, 246, 0.18)');
      fieldGlow.addColorStop(0.7, 'rgba(34, 211, 238, 0.07)');
      fieldGlow.addColorStop(1, 'rgba(2, 6, 23, 0)');
      ctx.fillStyle = fieldGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, 210, 0, Math.PI * 2);
      ctx.fill();

      // 2. Subtle outer calibration ring
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, 192, 0, Math.PI * 2);
      ctx.stroke();

      // 3. Faint full orbital guide tracks
      const trackSamples = 110;
      for (const orb of orbits) {
        ctx.beginPath();
        for (let i = 0; i <= trackSamples; i++) {
          const ang = (i / trackSamples) * Math.PI * 2;
          const p = evalOrbitPoint(orb, ang, t, gTiltX, gTiltY, cx, cy);
          if (i === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        ctx.closePath();
        ctx.strokeStyle = `rgba(${orb.rgb}, 0.14)`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // 4. Clustered 3D Nucleus (sorted back-to-front)
      const pulse = 1 + Math.sin(t * 2.5) * 0.045;
      const clusterR = 36 * pulse;
      const nRx = 0.42 + Math.cos(t * 0.45) * 0.16 + smy * 0.35;
      const nRy = t * 0.72 + smx * 0.45;

      const sortedNucleons = nucleons
        .map((n) => {
          const w = 1 + Math.sin(t * 3.4 + n.phase) * 0.04;
          const rPos = rot3(
            n.bx * clusterR * w,
            n.by * clusterR * w,
            n.bz * clusterR * w,
            nRx,
            nRy,
            t * 0.25
          );
          return { ...n, ...proj3(rPos.x, rPos.y, rPos.z, cx, cy) };
        })
        .sort((a, b) => a.z - b.z);

      for (const n of sortedNucleons) {
        const r = Math.max(5.5, 8.8 * n.s);
        const grad = ctx.createRadialGradient(n.x - r * 0.35, n.y - r * 0.35, r * 0.08, n.x, n.y, r);
        if (n.kind === 'highlight') {
          grad.addColorStop(0, '#ffffff');
          grad.addColorStop(0.45, '#f472b6');
          grad.addColorStop(1, '#9d174d');
        } else if (n.kind === 'proton') {
          grad.addColorStop(0, '#e0f2fe');
          grad.addColorStop(0.45, '#3b82f6');
          grad.addColorStop(1, '#1e3a8a');
        } else {
          grad.addColorStop(0, '#ede9fe');
          grad.addColorStop(0.5, '#8b5cf6');
          grad.addColorStop(1, '#4c1d95');
        }
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 5. Additive ('lighter') glowing comet wakes, cross-flares & hot electron heads
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // Radiant nucleus flare & horizontal/diagonal light streaks
      const coreFlare = ctx.createRadialGradient(cx, cy, 2, cx, cy, 88);
      coreFlare.addColorStop(0, 'rgba(255, 255, 255, 0.72)');
      coreFlare.addColorStop(0.28, 'rgba(125, 211, 252, 0.32)');
      coreFlare.addColorStop(0.65, 'rgba(139, 92, 246, 0.12)');
      coreFlare.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = coreFlare;
      ctx.beginPath();
      ctx.arc(cx, cy, 88, 0, Math.PI * 2);
      ctx.fill();

      const beamGrad = ctx.createLinearGradient(cx - 140, cy, cx + 140, cy);
      beamGrad.addColorStop(0, 'rgba(56, 189, 248, 0)');
      beamGrad.addColorStop(0.5, 'rgba(224, 242, 254, 0.28)');
      beamGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = beamGrad;
      ctx.fillRect(cx - 140, cy - 1.2, 280, 2.4);

      for (const orb of orbits) {
        const headAngle = t * orb.speed + orb.phase;
        const dir = Math.sign(orb.speed || 1);
        const wakeSteps = 44;

        // Draw tapered continuous comet wake from tail (i = wakeSteps) to head (i = 0)
        for (let i = wakeSteps; i > 0; i--) {
          const fracA = i / wakeSteps;
          const fracB = (i - 1) / wakeSteps;
          const angA = headAngle - dir * fracA * orb.trailSpan;
          const angB = headAngle - dir * fracB * orb.trailSpan;

          const pA = evalOrbitPoint(orb, angA, t, gTiltX, gTiltY, cx, cy);
          const pB = evalOrbitPoint(orb, angB, t, gTiltX, gTiltY, cx, cy);

          const intensity = Math.pow(1 - fracA, 1.45);
          const width = Math.max(0.8, 5.2 * intensity * pB.s);

          // Outer colored bloom stroke
          ctx.strokeStyle = `rgba(${orb.rgb}, ${(intensity * 0.55).toFixed(3)})`;
          ctx.lineWidth = width * 2.1;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(pA.x, pA.y);
          ctx.lineTo(pB.x, pB.y);
          ctx.stroke();

          // Bright inner filament
          ctx.strokeStyle = `rgba(${orb.coreRgb}, ${(intensity * 0.85).toFixed(3)})`;
          ctx.lineWidth = width * 0.75;
          ctx.beginPath();
          ctx.moveTo(pA.x, pA.y);
          ctx.lineTo(pB.x, pB.y);
          ctx.stroke();
        }

        // Bright electron head + flare
        const head = evalOrbitPoint(orb, headAngle, t, gTiltX, gTiltY, cx, cy);
        const r = Math.max(4.5, 6.2 * head.s);

        const eGlow = ctx.createRadialGradient(head.x, head.y, 0.5, head.x, head.y, r * 4.2);
        eGlow.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
        eGlow.addColorStop(0.32, `rgba(${orb.rgb}, 0.7)`);
        eGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = eGlow;
        ctx.beginPath();
        ctx.arc(head.x, head.y, r * 4.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(head.x, head.y, r * 0.75, 0, Math.PI * 2);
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
    <div
      style={{
        position: 'relative',
        width: 440,
        height: 440,
        maxWidth: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <canvas
        ref={canvasRef}
        style={{ width: 440, height: 440, maxWidth: '100%', display: 'block' }}
        aria-label="Luminous 3D atomic orbital visualization"
      />
    </div>
  );
}