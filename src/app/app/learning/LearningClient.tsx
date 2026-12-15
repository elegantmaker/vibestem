'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Search, Sigma, Atom, Cpu, Check, Play, Lock, ArrowUpRight,
  Sparkles, X, ChevronRight, RotateCcw, GraduationCap, ArrowLeft
} from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import type { ServerModule, ServerModulesBySubject, SubjectKey } from '@/lib/learning/fetchModules.server';
import type { MathProgressMap, ModuleStatus as MathStatus } from '@/lib/learning/fetchMathProgress';

type Status = 'complete' | 'active' | 'locked';

interface UI {
  id: string;
  title: string;
  desc: string;
  concept: string;
  lessons: number;
  duration: string;
  status: Status;
  progress: number;
}

const SUBJECTS: Record<SubjectKey, {
  label: string;
  Icon: typeof Atom;
  accent: string;
  rgb: string;
  system: string;
}> = {
  mathematics: {
    label: 'Mathematics', Icon: Sigma, accent: '#67f4e2', rgb: '103,244,226',
    system: 'MATHEMATICAL DIMENSION'
  },
  physics: {
    label: 'Physics', Icon: Atom, accent: '#b69aff', rgb: '182,154,255',
    system: 'ORBITAL DISCOVERY PATH'
  },
  engineering: {
    label: 'Engineering', Icon: Cpu, accent: '#ffc978', rgb: '255,201,120',
    system: 'ENGINEERING SYSTEMS GRID'
  }
};

const STATUS_LABEL: Record<Status, string> = {
  complete: 'COMPLETED',
  active: 'IN PROGRESS',
  locked: 'LOCKED'
};

function placeholderStatus(position: number): { status: Status; progress: number } {
  if (position === 0) return { status: 'complete', progress: 100 };
  if (position === 1) return { status: 'active', progress: 45 };
  return { status: 'locked', progress: 0 };
}

const MATH_LESSONS = 7;

const LESSON_TITLES: Record<'en' | 'uz' | 'ru', string[]> = {
  en: ['Foundations', 'Core Concepts', 'Worked Examples', 'Applications', 'Practice', 'Mastery Check', 'Extensions'],
  uz: ['Asoslar', 'Asosiy tushunchalar', 'Misol yechish', "Qo'llanilishi", 'Mashq', "O'zlashtirish sinovi", 'Kengaytirish'],
  ru: ['Основы', 'Основные концепции', 'Примеры решений', 'Применение', 'Практика', 'Проверка мастерства', 'Расширение']
};

function fakeLessonStatus(j: number, moduleStatus: Status): Status {
  if (moduleStatus === 'complete') return 'complete';
  if (moduleStatus === 'locked') return 'locked';
  if (j === 0) return 'complete';
  if (j === 1) return 'active';
  return 'locked';
}

/** Round to 2 decimals — makes SSR/client geometry deterministic. */
const r2 = (n: number) => Math.round(n * 100) / 100;

/* ============================================================
   GALAXY BACKGROUND
   ============================================================ */
function GalaxyBackground() {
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

/* ============================================================
   MATH DIMENSION — rounded, SSR-safe
   ============================================================ */
function MathDimension({
  modules,
  onSelectIndex,
  onHoverIdx
}: {
  modules: UI[];
  onSelectIndex: (i: number) => void;
  onHoverIdx: (i: number | null) => void;
}) {
  const { language } = useLanguage();
  const [chosen, setChosen] = useState<number | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [visibleLesson, setVisibleLesson] = useState<number>(-1);
  const [surge, setSurge] = useState(false);
  const [stagePx, setStagePx] = useState<number>(480);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  const C = 300;

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const compute = () => {
      const r = el.getBoundingClientRect();
      const s = Math.floor(Math.min(r.width, r.height) * 0.92);
      setStagePx(Math.min(Math.max(s, 240), 660));
    };
    compute();
    const ro = new ResizeObserver(compute);
    ro.observe(el);
    window.addEventListener('resize', compute);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', compute);
    };
  }, []);

  const scale = stagePx / 600;
  const mobile = stagePx < 380;
  const moduleSize = mobile ? 40 : 52;
  const moduleR = moduleSize / 2;
  const lessonSize = mobile ? 44 : 60;
  const coreSize = Math.max(72, Math.min(120, stagePx * 0.2));

  const maxAllowedR = 600 * (0.5 - moduleR / stagePx) * 0.96;
  const R = Math.max(140, Math.min(246, maxAllowedR));
  const tickOuter = R + 34;
  const tickInner = R + 20;
  const arcR = R + 6;

  const lessonTitles = LESSON_TITLES[language] ?? LESSON_TITLES.en;

  const modulePositions = useMemo(
    () =>
      modules.map((_, i) => {
        const angle = (-90 + (i * 360) / modules.length) * Math.PI / 180;
        return { x: C + R * Math.cos(angle), y: C + R * Math.sin(angle) };
      }),
    [modules, R]
  );

  const lessonNodes = useMemo(() => {
    if (chosen === null) return [];
    const m = modules[chosen];
    if (!m) return [];
    const count = MATH_LESSONS;
    const rx = R * 0.86;
    const ry = R * 0.78;
    const totalSpread = Math.min(310, count * 44);
    const startDeg = -90;
    return Array.from({ length: count }).map((_, j) => {
      const deg = startDeg + (totalSpread / (count - 1)) * j;
      const rad = (deg * Math.PI) / 180;
      return {
        index: j,
        title: lessonTitles[j] ?? `Lesson ${j + 1}`,
        status: fakeLessonStatus(j, m.status),
        bx: Math.cos(rad) * rx,
        by: Math.sin(rad) * ry
      };
    });
  }, [chosen, modules, lessonTitles, R]);

  useEffect(() => {
    setChosen(null);
    setExpanded(false);
    setVisibleLesson(-1);
  }, [modules]);

  useEffect(() => {
    const id = window.setInterval(() => {
      if (expanded) return;
      setSurge(true);
      window.setTimeout(() => setSurge(false), 2600);
    }, 6000);
    const first = window.setTimeout(() => {
      if (expanded) return;
      setSurge(true);
      window.setTimeout(() => setSurge(false), 2600);
    }, 800);
    return () => {
      window.clearInterval(id);
      window.clearTimeout(first);
    };
  }, [expanded]);

  useEffect(() => {
    if (chosen === null) {
      setVisibleLesson(-1);
      return;
    }
    const start = window.setTimeout(() => {
      lessonNodes.forEach((_, j) => {
        window.setTimeout(() => {
          setVisibleLesson(v => Math.max(v, j));
        }, j * 70);
      });
    }, 480);
    return () => window.clearTimeout(start);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chosen]);

  const openModule = (i: number) => {
    if (chosen !== null) return;
    setChosen(i);
    setExpanded(true);
    onSelectIndex(i);
  };

  const closeModule = () => {
    if (chosen === null) return;
    setExpanded(false);
    setVisibleLesson(-1);
    window.setTimeout(() => setChosen(null), 620);
  };

  const overallPct = Math.round(
    modules.reduce((s, m) => s + m.progress, 0) / Math.max(1, modules.length)
  );
  const ringC = 2 * Math.PI * arcR;

  return (
    <section className="vl-map-panel" aria-label="Mathematics progression map">
      <div className={'md-root ' + (expanded ? 'expanded' : '')} ref={wrapRef}>
        <style>{`
          .md-root { position: absolute; inset: 0; }
          .md-stage-wrap {
            position: absolute; inset: 0;
            display: grid; place-items: center;
          }
          .md-stage {
            position: relative;
            filter: drop-shadow(0 0 70px rgba(31,140,170,.14));
            transition: filter .55s;
          }
          .md-orbit {
            position: absolute; inset: 3.5%;
            border: 1px solid rgba(107,159,197,.18); border-radius: 50%;
            box-shadow: 0 0 90px rgba(31,140,170,.10), inset 0 0 70px rgba(27,124,155,.08);
          }
          .md-orbit::before {
            content: ""; position: absolute; inset: -2%;
            border: 1px dashed rgba(91,159,183,.10); border-radius: 50%;
            animation: md-slow-rot 120s linear infinite;
          }
          .md-orbit::after {
            content: ""; position: absolute; inset: 12%;
            border: 1px solid rgba(96,151,181,.06); border-radius: 50%;
          }
          @keyframes md-slow-rot { to { transform: rotate(360deg); } }

          .md-ticks {
            position: absolute; inset: 0; width: 100%; height: 100%;
            pointer-events: none; z-index: 1; overflow: visible;
            transform-origin: 50% 50%;
            animation: md-tick-spin 240s linear infinite;
          }
          @keyframes md-tick-spin { to { transform: rotate(360deg); } }
          .md-ticks line { stroke: rgba(84,242,223,.16); stroke-width: 1; stroke-linecap: round; }
          .md-ticks line.major { stroke: rgba(84,242,223,.32); stroke-width: 1.2; }

          .md-progress-arc { position: absolute; inset: 0; pointer-events: none; z-index: 2; }
          .md-progress-arc svg { width: 100%; height: 100%; overflow: visible; }
          .md-progress-arc .bgring { fill: none; stroke: rgba(255,255,255,.05); stroke-width: 2.5; }
          .md-progress-arc .fgring {
            fill: none; stroke: #54f2df; stroke-width: 2.5; stroke-linecap: round;
            filter: drop-shadow(0 0 8px rgba(84,242,223,.75));
            transition: stroke-dasharray 1.2s cubic-bezier(.2,.7,.2,1);
          }

          .md-neuron {
            position: absolute; inset: 0; width: 100%; height: 100%;
            pointer-events: none; z-index: 2; overflow: visible;
            transition: opacity .35s ease;
          }
          .md-neuron path {
            fill: none; stroke-width: 1.6; stroke-linecap: round;
            vector-effect: non-scaling-stroke; opacity: .38;
            transition: opacity .9s ease, filter .35s ease;
          }
          .md-neuron.surge path {
            opacity: 1;
            filter: drop-shadow(0 0 6px rgba(120,255,235,.75));
          }

          .md-center-core {
            position: absolute; left: 50%; top: 50%;
            transform: translate(-50%, -50%);
            border-radius: 50%; display: grid; place-items: center;
            background: #000; border: none;
            box-shadow:
              0 0 0 1px rgba(84,242,223,.35),
              0 0 22px rgba(84,242,223,.30),
              0 0 60px rgba(84,242,223,.18);
            z-index: 3;
            transition: opacity .55s, transform .55s cubic-bezier(.2,.7,.2,1);
          }
          .md-center-core::before {
            content: ""; position: absolute; inset: -18px; border-radius: 50%;
            border: 1px solid rgba(84,242,223,.10);
          }
          .md-center-core::after {
            content: ""; position: absolute; inset: -36px; border-radius: 50%;
            border: 1px dashed rgba(84,242,223,.05);
          }
          .md-core-sigma {
            line-height: 1; color: #54f2df; font-family: Georgia, serif;
            text-shadow: 0 0 22px rgba(77,233,223,.9);
            font-weight: 400; user-select: none; position: relative; z-index: 1;
          }

          .md-module {
            position: absolute; left: 50%; top: 50%;
            border-radius: 50%;
            border: 1px solid rgba(93,120,156,.55);
            background: radial-gradient(circle at 35% 28%, #16263f, #08132a 76%);
            color: #aebbd0; display: grid; place-items: center;
            font-family: 'Space Grotesk', sans-serif; font-weight: 600;
            cursor: pointer;
            box-shadow: 0 6px 20px rgba(0,0,0,.45), inset 0 0 14px rgba(139,180,208,.05);
            transition: transform .55s cubic-bezier(.2,.8,.15,1), opacity .45s,
                        background .4s, border-color .4s, box-shadow .4s, color .3s;
            z-index: 4; outline: none; letter-spacing: .02em;
            transform: translate(var(--dx, 0), var(--dy, 0));
            animation: md-node-float 7s ease-in-out infinite;
            animation-delay: calc(var(--float-delay, 0s) * -1);
          }
          @keyframes md-node-float {
            0%, 100% { transform: translate(var(--dx, 0), var(--dy, 0)) translateY(0); }
            50%      { transform: translate(var(--dx, 0), var(--dy, 0)) translateY(-4px); }
          }
          .md-module::before {
            content: ""; position: absolute; inset: -4px; border-radius: 50%;
            border: 1px solid rgba(84,242,223,.35);
            opacity: 0; pointer-events: none;
            animation: md-charge-ripple 6s ease-out infinite;
          }
          @keyframes md-charge-ripple {
            0% { opacity: .5; transform: scale(1); }
            55% { opacity: 0; transform: scale(1.7); }
            100% { opacity: 0; transform: scale(1.7); }
          }
          .md-module:hover:not(.chosen), .md-module:focus-visible:not(.chosen) {
            border-color: #54f2df; color: #fff;
            box-shadow: 0 0 24px rgba(76,233,223,.5), 0 6px 20px rgba(0,0,0,.5);
            transform: translate(var(--dx, 0), var(--dy, 0)) scale(1.1);
            animation: none;
          }
          .md-module.done {
            background: radial-gradient(circle at 35% 28%, #3dd8c4, #087f87);
            border-color: #8cfff1; color: #06242b;
            box-shadow: 0 0 26px rgba(55,230,216,.55), inset 0 0 10px rgba(255,255,255,.25);
          }
          .md-module.current {
            border: 1.5px solid #a98aff; color: #fff;
            background: radial-gradient(circle at 35% 28%, #241a4c, #0d1230 78%);
            box-shadow: 0 0 0 6px rgba(169,138,255,.12), 0 0 30px rgba(169,138,255,.55);
          }
          .md-module.locked { opacity: .82; }

          .md-lesson-paths {
            position: absolute; inset: 0; width: 100%; height: 100%;
            overflow: visible; pointer-events: none; z-index: 4;
          }
          .md-lesson-paths path {
            fill: none; stroke: rgba(72,230,213,.55); stroke-width: 1.4;
            filter: drop-shadow(0 0 4px rgba(67,233,215,.7));
            stroke-dasharray: 500; stroke-dashoffset: 500;
            transition: stroke-dashoffset .8s cubic-bezier(.2,.7,.2,1);
          }
          .md-root.expanded .md-lesson-paths path { stroke-dashoffset: 0; }

          .md-lesson-node {
            position: absolute; left: 50%; top: 50%;
            border-radius: 50%;
            border: 1px solid rgba(95,233,220,.55);
            background: radial-gradient(circle at 35% 28%, #164253, #091629 76%);
            box-shadow: 0 0 24px rgba(63,229,213,.28), inset 0 0 16px rgba(80,229,213,.10);
            color: #eafaff; display: flex; flex-direction: column; align-items: center; justify-content: center;
            gap: 2px; cursor: pointer;
            transform: translate(var(--tx, 0), var(--ty, 0)) scale(.1);
            opacity: 0; pointer-events: none;
            transition: transform .8s cubic-bezier(.16,.82,.2,1), opacity .35s,
                        border-color .3s, box-shadow .3s, background .3s;
            z-index: 6;
          }
          .md-lesson-node b { font-family: 'Space Grotesk', sans-serif; font-weight: 600; }
          .md-lesson-node small { font-family: 'DM Mono', monospace; letter-spacing: .14em; color: #91b8c4; text-transform: uppercase; }
          .md-lesson-node.locked { filter: saturate(.5); color: #7d8aa1; border-color: rgba(82,98,122,.6); cursor: not-allowed; }
          .md-lesson-node.visible {
            opacity: 1; pointer-events: auto;
            transform: translate(var(--tx, 0), var(--ty, 0)) scale(1);
          }
          .md-lesson-label {
            position: absolute; left: 50%; top: 100%;
            transform: translate(-50%, 6px);
            width: 120px; text-align: center;
            font-family: 'Inter', sans-serif; font-size: 9px; color: #aebdd0; line-height: 1.3;
            pointer-events: none; opacity: 0; transition: opacity .3s;
          }
          .md-lesson-node.visible .md-lesson-label { opacity: 1; }

          .md-root.expanded .md-module:not(.chosen) {
            opacity: 0; pointer-events: none;
            transform: translate(var(--dx), var(--dy)) scale(.15) !important;
            animation: none !important;
          }
          .md-root.expanded .md-module.chosen {
            z-index: 7;
            transform: translate(0, 0) scale(2.25) !important;
            background: radial-gradient(circle at 35% 28%, #24677a, #0c243c 78%);
            border: 2px solid #54f2df;
            box-shadow: 0 0 0 12px rgba(75,232,212,.10), 0 0 70px rgba(67,235,223,.7);
            color: #fff; animation: none !important;
          }
          .md-root.expanded .md-module.chosen::before { opacity: 0; }
          .md-root.expanded .md-center-core {
            opacity: .35; transform: translate(-50%, -50%) scale(.6);
          }
          .md-root.expanded .md-neuron { opacity: .15; }
          .md-root.expanded .md-stage { filter: drop-shadow(0 0 40px rgba(53,215,213,.14)); }

          .md-back {
            position: absolute; top: 12px; left: 12px; z-index: 10;
            display: inline-flex; align-items: center; gap: 6px;
            padding: 7px 12px; border-radius: 9px; cursor: pointer;
            border: 1px solid rgba(105,233,220,.4);
            background: rgba(11,27,44,.86); color: #54f2df;
            font-family: 'DM Mono', monospace; font-size: 9px; letter-spacing: .16em;
            text-transform: uppercase; backdrop-filter: blur(10px);
            opacity: 0; pointer-events: none; transform: translateY(-8px);
            transition: .35s cubic-bezier(.2,.7,.2,1);
          }
          .md-back:hover { background: rgba(22,53,72,.92); border-color: #54f2df; box-shadow: 0 0 20px rgba(84,242,223,.25); }
          .md-root.expanded .md-back { opacity: 1; pointer-events: auto; transform: translateY(0); }

          @media (prefers-reduced-motion: reduce) {
            .md-root *, .md-root *::before, .md-root *::after {
              animation-duration: .01ms !important;
              animation-iteration-count: 1 !important;
              transition-duration: .01ms !important;
            }
          }
        `}</style>

        <button type="button" className="md-back" onClick={closeModule}>
          <ArrowLeft size={12} /> Back
        </button>

        <div className="md-stage-wrap">
          <div className="md-stage" style={{ width: stagePx, height: stagePx }}>
            <div className="md-orbit" />

            {/* TICK MARKS — local tick radius renamed to r2Inner to avoid shadowing r2() */}
            <svg className="md-ticks" viewBox="0 0 600 600" aria-hidden="true">
              {Array.from({ length: 90 }).map((_, i) => {
                const a = (i * 4 * Math.PI) / 180 - Math.PI / 2;
                const major = i % 9 === 0;
                const r1 = tickOuter;
                const r2Inner = major ? tickInner - 6 : tickInner;
                return (
                  <line
                    key={i}
                    x1={r2(C + r1 * Math.cos(a))}
                    y1={r2(C + r1 * Math.sin(a))}
                    x2={r2(C + r2Inner * Math.cos(a))}
                    y2={r2(C + r2Inner * Math.sin(a))}
                    className={major ? 'major' : ''}
                  />
                );
              })}
            </svg>

            <div className="md-progress-arc">
              <svg viewBox="0 0 600 600" aria-hidden="true">
                <circle className="bgring" cx={C} cy={C} r={arcR} />
                <circle
                  className="fgring" cx={C} cy={C} r={arcR}
                  transform={`rotate(-90 ${C} ${C})`}
                  style={{ strokeDasharray: `${r2((overallPct / 100) * ringC)} ${r2(ringC)}` }}
                />
              </svg>
            </div>

            {/* NEURON STRINGS */}
            <svg
              className={'md-neuron' + (surge ? ' surge' : '')}
              viewBox="0 0 600 600"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <defs>
                {modules.map((m, i) => {
                  const pos = modulePositions[i];
                  return (
                    <linearGradient
                      key={m.id}
                      id={`ng-${i}`}
                      gradientUnits="userSpaceOnUse"
                      x1={C} y1={C} x2={r2(pos.x)} y2={r2(pos.y)}
                    >
                      <stop offset="0" stopColor="rgba(84,242,223,0.95)" />
                      <stop offset="0.4" stopColor="rgba(84,242,223,0.55)" />
                      <stop offset="1" stopColor="rgba(84,242,223,0.20)" />
                    </linearGradient>
                  );
                })}
              </defs>
              {modules.map((m, i) => {
                const pos = modulePositions[i];
                const bend = 0.14 + (i % 3) * 0.05;
                const mx = C + (pos.x - C) * 0.5;
                const my = C + (pos.y - C) * 0.5;
                const cpx = mx - (pos.y - C) * bend;
                const cpy = my + (pos.x - C) * bend;
                return (
                  <path
                    key={m.id}
                    d={`M ${C} ${C} Q ${r2(cpx)} ${r2(cpy)}, ${r2(pos.x)} ${r2(pos.y)}`}
                    stroke={`url(#ng-${i})`}
                  />
                );
              })}
            </svg>

            <div
              className="md-center-core"
              aria-hidden="true"
              style={{ width: coreSize, height: coreSize }}
            >
              <div className="md-core-sigma" style={{ fontSize: coreSize * 0.44 }}>Σ</div>
            </div>

            {/* LESSON PATHS */}
            <svg className="md-lesson-paths" viewBox="0 0 600 600" preserveAspectRatio="none" aria-hidden="true">
              {lessonNodes.map(l => {
                const ex = C + l.bx;
                const ey = C + l.by;
                const cx1 = C + l.bx * 0.10;
                const cy1 = C + l.by * 0.10;
                const cx2 = C + l.bx * 0.82;
                const cy2 = C + l.by * 0.82;
                return (
                  <path
                    key={l.index}
                    d={`M ${C} ${C} C ${r2(cx1)} ${r2(cy1)}, ${r2(cx2)} ${r2(cy2)}, ${r2(ex)} ${r2(ey)}`}
                  />
                );
              })}
            </svg>

            {/* MODULE NODES */}
            {modules.map((m, i) => {
              const pos = modulePositions[i];
              const stClass = m.status === 'complete' ? 'done' : m.status === 'active' ? 'current' : 'locked';
              const isChosen = chosen === i;
              return (
                <button
                  key={m.id}
                  type="button"
                  className={`md-module ${stClass} ${isChosen ? 'chosen' : ''}`}
                  style={{
                    width: moduleSize,
                    height: moduleSize,
                    marginLeft: -moduleR,
                    marginTop: -moduleR,
                    fontSize: moduleSize * 0.27,
                    ['--dx' as string]: `${r2((pos.x - C) * scale)}px`,
                    ['--dy' as string]: `${r2((pos.y - C) * scale)}px`,
                    ['--float-delay' as string]: `${(i * 0.31) % 7}s`
                  }}
                  aria-label={`Module ${i + 1}: ${m.title}`}
                  onMouseEnter={() => onHoverIdx(i)}
                  onMouseLeave={() => onHoverIdx(null)}
                  onFocus={() => onHoverIdx(i)}
                  onBlur={() => onHoverIdx(null)}
                  onClick={() => openModule(i)}
                >
                  {String(i + 1).padStart(2, '0')}
                </button>
              );
            })}

            {/* LESSON NODES */}
            {lessonNodes.map(l => {
              const isVisible = expanded && l.index <= visibleLesson;
              return (
                <button
                  key={l.index}
                  type="button"
                  className={`md-lesson-node ${l.status} ${isVisible ? 'visible' : ''}`}
                  style={{
                    width: lessonSize,
                    height: lessonSize,
                    marginLeft: -lessonSize / 2,
                    marginTop: -lessonSize / 2,
                    ['--tx' as string]: `${r2(l.bx * scale)}px`,
                    ['--ty' as string]: `${r2(l.by * scale)}px`
                  }}
                  aria-label={`Lesson ${l.index + 1}: ${l.title}`}
                >
                  <b style={{ fontSize: lessonSize * 0.24 }}>{String(l.index + 1).padStart(2, '0')}</b>
                  <small style={{ fontSize: Math.max(6, lessonSize * 0.11) }}>
                    {l.status === 'complete' ? 'DONE' :
                     l.status === 'active' ? 'START' :
                     'LOCKED'}
                  </small>
                  <span className="md-lesson-label">{l.title}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============================================================
   MAIN
   ============================================================ */

export default function LearningClient({
  modulesBySubject,
  mathProgress
}: {
  modulesBySubject: ServerModulesBySubject;
  mathProgress: MathProgressMap;
}) {
  const { language } = useLanguage();
  const [subject, setSubject] = useState<SubjectKey>('mathematics');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(0);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);

  const meta = SUBJECTS[subject];

  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    const prevHtml = html.style.overflow;
    const prevBody = body.style.overflow;
    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';
    return () => {
      html.style.overflow = prevHtml;
      body.style.overflow = prevBody;
    };
  }, []);

  const modules: UI[] = useMemo(() => {
    return modulesBySubject[subject].map((m: ServerModule) => {
      const t = m.i18n[language] ?? m.i18n.en;
      let status: Status;
      let prog: number;
      if (subject === 'mathematics' && mathProgress[m.id]) {
        status = mathProgress[m.id].status as MathStatus;
        prog = mathProgress[m.id].progress;
      } else {
        const ph = placeholderStatus(m.position);
        status = ph.status;
        prog = ph.progress;
      }
      return {
        id: m.id,
        title: t.title,
        desc: t.desc,
        concept: m.concept,
        lessons: subject === 'mathematics' ? MATH_LESSONS : m.lessons,
        duration: m.duration,
        status,
        progress: prog
      };
    });
  }, [modulesBySubject, subject, language, mathProgress]);

  const current = modules[selected] ?? modules[0];

  const sidebarIdx =
    hoverIdx !== null && hoverIdx >= 0 && hoverIdx < modules.length
      ? hoverIdx
      : selected;
  const sidebarModule = modules[sidebarIdx] ?? current;

  const accentStyle = {
    '--subject-accent': meta.accent,
    '--subject-rgb': meta.rgb
  } as React.CSSProperties;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return modules.map((m, i) => ({ ...m, index: i }))
      .filter(m => !q || `${m.title} ${m.desc} ${m.concept}`.toLowerCase().includes(q));
  }, [modules, query]);

  const nextIndex = modules.findIndex(m => m.status === 'active');

  useEffect(() => {
    const idx = modules.findIndex(m => m.status === 'active');
    setSelected(Math.max(0, idx));
    setQuery('');
    setPreviewOpen(false);
    setHoverIdx(null);
  }, [subject, language]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!previewOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setPreviewOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [previewOpen]);

  const chooseSubject = (key: SubjectKey) => setSubject(key);
  const selectModule = (index: number) => { setSelected(index); setPreviewOpen(false); };
  const openPreview = () => setPreviewOpen(true);

  const nodePositions = useMemo(() => {
    const count = modules.length;
    return modules.map((_, i) => {
      if (subject === 'physics') {
        const angle = (i / Math.max(1, count)) * Math.PI * 2 - Math.PI / 2;
        return { x: 50 + 40 * Math.cos(angle), y: 50 + 39 * Math.sin(angle) };
      }
      const cols = 5;
      const row = Math.floor(i / cols);
      const col = i % cols;
      return { x: 12 + col * 19, y: 18 + row * 31 };
    });
  }, [modules, subject]);

  const pathPoints = nodePositions.map(p => `${p.x},${p.y}`).join(' ');

  if (!current) {
    return (
      <div className="vibe-learning" style={accentStyle}>
        <GalaxyBackground />
        <div style={{ position: 'relative', zIndex: 1, minHeight: '60vh', display: 'grid', placeItems: 'center', color: '#9ca8bf', fontSize: 13 }}>
          No modules are available for {meta.label} yet.
        </div>
      </div>
    );
  }

  return (
    <div className="vibe-learning" style={accentStyle}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=Manrope:wght@400;500;600;700;800&family=Space+Grotesk:wght@400;500;600;700&display=swap');
        .vibe-learning{--ink:#f3f6ff;--muted:#8792aa;--faint:#58647c;--panel:rgba(12,18,35,.76);--line:rgba(177,197,255,.12);position:relative;isolation:isolate;height:100%;max-height:100%;min-height:0;overflow:hidden;border-radius:26px;color:var(--ink);font-family:'Manrope',sans-serif;background:#040712;}
        .vibe-learning *{box-sizing:border-box}
        .vibe-learning button,.vibe-learning input{font:inherit}
        .vibe-learning button{color:inherit}
        .vl-galaxy{position:absolute;inset:0;z-index:0;overflow:hidden;pointer-events:none}
        .vl-galaxy-spin{
          position:absolute;left:50%;top:50%;
          width:150vmax;height:150vmax;
          transform:translate(-50%,-50%);
          animation:vl-galaxy-spin 300s linear infinite;
          opacity:.95;
        }
        @keyframes vl-galaxy-spin{
          to{transform:translate(-50%,-50%) rotate(360deg);}
        }
        .vl-galaxy-twinkle{position:absolute;inset:0;width:100%;height:100%}
        .vl-shell{position:relative;z-index:1;padding:clamp(8px,1.1vw,14px);max-width:1600px;margin:0 auto;height:100%;display:flex;flex-direction:column;overflow:hidden}
        .vl-controls{display:flex;justify-content:space-between;align-items:center;gap:14px;padding:6px 8px;border:1px solid var(--line);border-radius:14px;background:rgba(12,18,35,.55);backdrop-filter:blur(18px);margin-bottom:10px;flex-shrink:0}
        .vl-tabs{display:flex;gap:7px;flex-wrap:wrap}
        .vl-search{position:relative;min-width:220px}
        .vl-search svg{position:absolute;left:13px;top:50%;transform:translateY(-50%);color:#7e8aa3}
        .vl-search input{width:100%;height:34px;padding:0 14px 0 38px;border:1px solid var(--line);border-radius:12px;background:rgba(3,7,17,.55);outline:none;color:#fff;font-size:11px;transition:.2s}
        .vl-search input:focus{border-color:rgba(var(--subject-rgb),.5);box-shadow:0 0 0 3px rgba(var(--subject-rgb),.08)}
        .vl-content{display:grid;grid-template-columns:minmax(0,1fr) 260px;grid-template-rows:minmax(0,1fr);gap:14px;align-items:stretch;flex:1;min-height:0}
        .vl-map-panel{border:1px solid var(--line);border-radius:20px;background:linear-gradient(145deg,rgba(17,25,47,.68),rgba(8,13,27,.68));backdrop-filter:blur(18px);box-shadow:0 18px 55px rgba(0,0,0,.28),inset 0 1px 0 rgba(255,255,255,.04);min-height:0;position:relative;overflow:hidden}
        .vl-inspector{
          position:relative;
          padding:16px;
          display:flex;flex-direction:column;gap:12px;min-width:0;min-height:0;overflow:hidden;
          border-radius:20px;
          border:1px solid rgba(160,185,230,.14);
          background:linear-gradient(160deg, rgba(20,30,55,.55), rgba(8,14,28,.65));
          backdrop-filter: blur(22px) saturate(140%);
          -webkit-backdrop-filter: blur(22px) saturate(140%);
          box-shadow:
            0 24px 70px rgba(0,0,0,.55),
            0 2px 12px rgba(0,0,0,.35),
            inset 0 1px 0 rgba(255,255,255,.08),
            inset 0 -1px 0 rgba(0,0,0,.4);
        }
        .vl-inspector::before{
          content:"";position:absolute;left:14px;right:14px;top:0;height:1px;pointer-events:none;
          background:linear-gradient(90deg,transparent,rgba(140,210,255,.4),transparent);
          opacity:.7;
        }
        .vl-inspector::after{
          content:"";position:absolute;inset:0;pointer-events:none;border-radius:20px;
          background:radial-gradient(120% 80% at 100% 0%, rgba(120,200,255,.08), transparent 55%);
        }
        .vl-inspector > *{position:relative;z-index:1}
        .vl-inspector-top{display:flex;justify-content:space-between;align-items:center}
        .vl-inspector-kicker{font:500 9px 'DM Mono',monospace;letter-spacing:1.4px;color:var(--subject-accent);text-transform:uppercase}
        .vl-index{font:400 9px 'DM Mono',monospace;color:#66738b}
        .vl-inspector h2{font:600 19px/1.15 'Space Grotesk',sans-serif;letter-spacing:-.5px;margin:5px 0 5px}
        .vl-inspector-desc{color:#98a5bc;font-size:11px;line-height:1.6;margin:0}
        .vl-art{height:100px;border:1px solid rgba(var(--subject-rgb),.16);border-radius:14px;position:relative;overflow:hidden;background:radial-gradient(ellipse at 50% 55%,rgba(var(--subject-rgb),.12),transparent 55%),rgba(4,8,19,.65)}
        .vl-art:before{content:"";position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.035) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.035) 1px,transparent 1px);background-size:24px 24px;mask-image:radial-gradient(ellipse,black,transparent 75%)}
        .vl-art-label{position:absolute;left:12px;top:9px;color:#63718b;font:400 8px 'DM Mono',monospace;letter-spacing:1px}
        .vl-art svg{position:absolute;inset:0;width:100%;height:100%}
        .vl-art-orbit{fill:none;stroke:var(--subject-accent);stroke-width:1;opacity:.72}
        .vl-stat-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}
        .vl-stat{padding:9px 10px;border:1px solid rgba(255,255,255,.08);border-radius:11px;background:rgba(255,255,255,.025)}
        .vl-stat-label{color:#738099;font:400 8px 'DM Mono',monospace;letter-spacing:1px;text-transform:uppercase}
        .vl-stat-value{margin-top:4px;color:#e9efff;font:600 14px 'Space Grotesk',sans-serif}
        .vl-progress{display:grid;gap:7px}
        .vl-progress-head{display:flex;justify-content:space-between;color:#8996ad;font:400 9px 'DM Mono',monospace;letter-spacing:.7px}
        .vl-progress-track{height:5px;border-radius:99px;background:rgba(255,255,255,.08);overflow:hidden}
        .vl-progress-fill{height:100%;border-radius:99px;background:linear-gradient(90deg,rgba(var(--subject-rgb),.5),var(--subject-accent));box-shadow:0 0 14px rgba(var(--subject-rgb),.4);transition:width .4s}
        .vl-action{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;padding:11px 14px;border:1px solid var(--subject-accent);border-radius:12px;background:var(--subject-accent);color:#07111a!important;font-size:11px;font-weight:800;letter-spacing:.6px;cursor:pointer;transition:.2s;margin-top:auto;box-shadow:0 8px 25px rgba(var(--subject-rgb),.16)}
        .vl-action:hover{transform:translateY(-2px);box-shadow:0 12px 30px rgba(var(--subject-rgb),.25);filter:brightness(1.08)}
        .vl-action:disabled{cursor:not-allowed;opacity:.55;filter:grayscale(.35);transform:none;box-shadow:none}
        .vl-secondary{width:100%;border:0;background:transparent;color:#8d9ab2;cursor:pointer;font-size:10px;padding:3px}
        .vl-secondary:hover{color:#fff}
        .vl-map-stage{position:absolute;inset:0;overflow:hidden}
        .vl-map-stage:before{content:"";position:absolute;inset:12% 8%;border:1px solid rgba(255,255,255,.045);border-radius:50%;transform:scaleY(.7);pointer-events:none}
        .vl-map-stage:after{content:"";position:absolute;width:45%;height:45%;left:27.5%;top:27.5%;border-radius:50%;background:radial-gradient(circle,rgba(var(--subject-rgb),.12),transparent 68%);filter:blur(16px);pointer-events:none}
        .vl-map-svg{position:absolute;inset:0;width:100%;height:100%;z-index:1;overflow:visible}
        .vl-map-svg .main-path{fill:none;stroke:rgba(var(--subject-rgb),.55);stroke-width:.28;stroke-dasharray:1.2 1.4;vector-effect:non-scaling-stroke}
        .vl-map-svg .halo-path{fill:none;stroke:rgba(var(--subject-rgb),.16);stroke-width:12;filter:blur(8px);vector-effect:non-scaling-stroke}
        .vl-map-svg .branch{fill:none;stroke:rgba(175,193,232,.12);stroke-width:.2;stroke-dasharray:.7 1.2;vector-effect:non-scaling-stroke}
        .vl-map-node{position:absolute;z-index:3;transform:translate(-50%,-50%);border:0;background:none;padding:0;cursor:pointer;text-align:center;min-width:46px}
        .vl-node-core{width:42px;height:42px;margin:auto;display:grid;place-items:center;border:1px solid rgba(180,198,240,.28);border-radius:15px;background:linear-gradient(145deg,rgba(27,39,67,.95),rgba(9,15,31,.98));color:#8391aa;box-shadow:0 8px 22px rgba(0,0,0,.35);transition:transform .24s,border-color .24s,box-shadow .24s;position:relative}
        .vl-node-core:before{content:"";position:absolute;inset:-5px;border:1px solid rgba(255,255,255,.08);border-radius:19px;transform:rotate(45deg);transition:.25s}
        .vl-map-node:hover .vl-node-core{transform:translateY(-4px) scale(1.07);border-color:var(--subject-accent)}
        .vl-map-node.selected .vl-node-core{border-color:var(--subject-accent);color:var(--subject-accent);box-shadow:0 0 0 4px rgba(var(--subject-rgb),.1),0 0 28px rgba(var(--subject-rgb),.24)}
        .vl-map-node.complete .vl-node-core{color:var(--subject-accent);border-color:rgba(var(--subject-rgb),.55);background:linear-gradient(145deg,rgba(var(--subject-rgb),.16),rgba(9,15,31,.98))}
        .vl-map-node.active .vl-node-core{color:#fff;border-color:var(--subject-accent);background:linear-gradient(145deg,rgba(var(--subject-rgb),.28),rgba(18,25,48,.98));box-shadow:0 0 28px rgba(var(--subject-rgb),.22);animation:vl-pulse 3s ease-in-out infinite}
        .vl-map-node.locked .vl-node-core{color:#68748b}
        @keyframes vl-pulse{50%{box-shadow:0 0 0 8px rgba(var(--subject-rgb),.035),0 0 30px rgba(var(--subject-rgb),.26)}}
        .vl-node-label{display:block;margin-top:9px;max-width:115px;color:#aab5ca;font-size:9px;font-weight:700;line-height:1.35;text-shadow:0 2px 8px #060a14}
        .vl-map-node.selected .vl-node-label{color:#fff}
        .vl-map-node.locked .vl-node-label{color:#718099}
        .vl-map-center{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:2;width:112px;height:112px;border:1px solid rgba(var(--subject-rgb),.25);border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle,rgba(var(--subject-rgb),.12),rgba(8,14,29,.7) 70%);box-shadow:0 0 70px rgba(var(--subject-rgb),.1),inset 0 0 35px rgba(var(--subject-rgb),.08);pointer-events:none}
        .vl-map-center:before,.vl-map-center:after{content:"";position:absolute;inset:-12px;border:1px dashed rgba(var(--subject-rgb),.23);border-radius:50%;animation:vl-rotate 38s linear infinite}
        .vl-map-center:after{inset:-25px;border-color:rgba(255,255,255,.08);animation-direction:reverse;animation-duration:55s}
        @keyframes vl-rotate{to{transform:rotate(360deg)}}
        .vl-center-inner{text-align:center}
        .vl-center-inner svg{color:var(--subject-accent);margin:0 auto 7px}
        .vl-center-inner span{display:block;font:500 8px 'DM Mono',monospace;letter-spacing:1px;color:#c4cde0}
        .vl-map-legend{position:absolute;left:16px;bottom:14px;display:flex;gap:12px;z-index:4;flex-wrap:wrap}
        .vl-legend-item{display:flex;align-items:center;gap:6px;color:#75829a;font:400 9px 'DM Mono',monospace}
        .vl-legend-dot{width:7px;height:7px;border-radius:50%;background:#59657b}
        .vl-legend-dot.done{background:var(--subject-accent);box-shadow:0 0 8px var(--subject-accent)}
        .vl-legend-dot.now{background:#fff;box-shadow:0 0 8px var(--subject-accent)}
        .vl-map-empty{position:absolute;inset:0;display:grid;place-items:center;color:#9ba8bf;font-size:13px}
        .vl-modal-backdrop{position:fixed;inset:0;z-index:1000;display:grid;place-items:center;padding:20px;background:rgba(2,5,13,.78);backdrop-filter:blur(14px)}
        .vl-modal{width:min(520px,100%);position:relative;border:1px solid rgba(var(--subject-rgb),.28);border-radius:22px;padding:27px;background:linear-gradient(145deg,#151e36,#090f20);box-shadow:0 30px 100px rgba(0,0,0,.6)}
        .vl-modal-close{position:absolute;right:17px;top:17px;width:34px;height:34px;border:1px solid var(--line);border-radius:10px;background:rgba(255,255,255,.04);display:grid;place-items:center;cursor:pointer;color:#aab6ca}
        .vl-modal-icon{width:48px;height:48px;border:1px solid rgba(var(--subject-rgb),.35);border-radius:15px;display:grid;place-items:center;color:var(--subject-accent);background:rgba(var(--subject-rgb),.08);margin-bottom:20px}
        .vl-modal h3{font:600 25px 'Space Grotesk',sans-serif;margin:8px 0}
        .vl-modal p{font-size:12px;line-height:1.8;color:#9ca9bf;margin:0 0 18px}
        .vl-modal-note{display:flex;gap:10px;align-items:flex-start;padding:13px;border:1px solid rgba(255,255,255,.08);border-radius:12px;background:rgba(255,255,255,.03);color:#9ca9bf;font-size:10px;line-height:1.6}
        .vl-modal-note svg{color:var(--subject-accent);flex:none}
        .vl-modal-button{margin-top:19px;width:100%;border:1px solid var(--subject-accent);border-radius:11px;padding:12px;background:rgba(var(--subject-rgb),.12);color:var(--subject-accent);font-size:11px;font-weight:800;cursor:pointer}
        @media(max-width:1120px){.vl-content{grid-template-columns:minmax(0,1fr) 236px}}
        @media(max-width:900px){
          .vl-content{grid-template-columns:1fr;grid-template-rows:minmax(0,1fr) auto}
          .vl-inspector{flex-direction:row;flex-wrap:wrap;overflow:hidden;padding:12px}
          .vl-inspector > div:first-child{flex:1 1 100%}
          .vl-art{display:none}
          .vl-stat-grid{flex:1 1 100%}
          .vl-progress{flex:1 1 100%}
          .vl-action{width:100%}
        }
        @media(prefers-reduced-motion:reduce){
          .vibe-learning *, .vibe-learning *:before, .vibe-learning *:after{
            animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;
          }
        }
      `}</style>

      <GalaxyBackground />

      <div className="vl-shell">
        <div className="vl-controls">
          <div
            className="vl-tabs"
            role="tablist"
            aria-label="Learning subjects"
            style={{
              gap: 0,
              borderBottom: '1px solid rgba(131,166,211,.16)',
              padding: 0,
              borderRadius: 0,
              display: 'flex',
              flexWrap: 'wrap'
            }}
          >
            {(Object.keys(SUBJECTS) as SubjectKey[]).map(key => {
              const item = SUBJECTS[key];
              const Icon = item.Icon;
              const isActive = subject === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => chooseSubject(key)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '10px 16px',
                    background: 'transparent',
                    border: 'none',
                    borderBottom: isActive ? `2px solid ${item.accent}` : '2px solid transparent',
                    color: isActive ? item.accent : '#8d9ab2',
                    fontSize: 13,
                    fontWeight: 600,
                    letterSpacing: '0.01em',
                    cursor: 'pointer',
                    transition: 'color .2s, border-color .2s',
                    marginBottom: -1
                  }}
                >
                  <Icon size={15} /> {item.label}
                </button>
              );
            })}
          </div>

          {subject !== 'mathematics' && (
            <label className="vl-search">
              <Search size={15} />
              <input
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Find a concept or module..."
                aria-label="Search learning modules"
              />
            </label>
          )}
        </div>

        <div className="vl-content">
          {subject === 'mathematics' ? (
            <>
              <MathDimension
                modules={modules}
                onSelectIndex={setSelected}
                onHoverIdx={setHoverIdx}
              />

              <aside className="vl-inspector">
                <div>
                  <div className="vl-inspector-top">
                    <span className="vl-inspector-kicker">MODULE INSIGHT</span>
                    <span className="vl-index">
                      {String(sidebarIdx + 1).padStart(2, '0')} / {String(modules.length).padStart(2, '0')}
                    </span>
                  </div>
                  <h2>{sidebarModule.title}</h2>
                  <p className="vl-inspector-desc">{sidebarModule.desc}</p>
                </div>

                <div className="vl-art">
                  <span className="vl-art-label">CONCEPT // {sidebarModule.concept.toUpperCase()}</span>
                  <svg viewBox="0 0 320 142" aria-hidden="true">
                    <path d="M18 105 C62 105 60 25 108 25 S150 116 190 80 S245 22 300 36" className="vl-art-orbit" strokeDasharray="4 5" />
                    <path d="M18 118 L300 118 M40 14 L40 126 M100 14 L100 126 M160 14 L160 126 M220 14 L220 126 M280 14 L280 126" stroke="rgba(255,255,255,.08)" fill="none" />
                    <circle cx="108" cy="25" r="5" fill="var(--subject-accent)" />
                    <circle cx="190" cy="80" r="4" fill="var(--subject-accent)" />
                    <circle cx="260" cy="29" r="3" fill="var(--subject-accent)" />
                  </svg>
                </div>

                <div className="vl-stat-grid">
                  <div className="vl-stat">
                    <div className="vl-stat-label">Lessons</div>
                    <div className="vl-stat-value">{MATH_LESSONS}</div>
                  </div>
                  <div className="vl-stat">
                    <div className="vl-stat-label">Estimated time</div>
                    <div className="vl-stat-value">{sidebarModule.duration}</div>
                  </div>
                  <div className="vl-stat" style={{ gridColumn: '1 / -1' }}>
                    <div className="vl-stat-label">Pathway status</div>
                    <div
                      className="vl-stat-value"
                      style={{
                        fontSize: 13,
                        color:
                          sidebarModule.status === 'complete' ? 'var(--subject-accent)' :
                          sidebarModule.status === 'active' ? '#a98aff' :
                          '#aab5ca'
                      }}
                    >
                      {STATUS_LABEL[sidebarModule.status]}
                    </div>
                  </div>
                </div>

                <div className="vl-progress">
                  <div className="vl-progress-head">
                    <span>MODULE PROGRESS</span>
                    <span>{sidebarModule.progress}%</span>
                  </div>
                  <div className="vl-progress-track">
                    <div className="vl-progress-fill" style={{ width: `${sidebarModule.progress}%` }} />
                  </div>
                </div>

                <button
                  type="button"
                  className="vl-action"
                  disabled={sidebarModule.status === 'locked'}
                >
                  {sidebarModule.status === 'complete' ? <RotateCcw size={15} /> :
                   sidebarModule.status === 'active' ? <Play size={15} /> :
                   <Lock size={15} />}
                  {sidebarModule.status === 'complete' ? 'REVISIT MODULE' :
                   sidebarModule.status === 'active' ? 'CONTINUE LEARNING' :
                   'PATHWAY LOCKED'}
                </button>
              </aside>
            </>
          ) : (
            <>
              <section className="vl-map-panel" aria-label={`${meta.label} progression map`}>
                {subject === 'physics' ? (
                  <div className="vl-map-stage">
                    <svg className="vl-map-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                      <ellipse cx="50" cy="50" rx="39" ry="38" className="halo-path" />
                      <ellipse cx="50" cy="50" rx="39" ry="38" className="main-path" />
                      <ellipse cx="50" cy="50" rx="30" ry="29" className="branch" />
                      <ellipse cx="50" cy="50" rx="20" ry="19" className="branch" />
                      {nodePositions.map((p, i) => <line key={i} x1="50" y1="50" x2={r2(p.x)} y2={r2(p.y)} className="branch" />)}
                    </svg>
                    <div className="vl-map-center"><div className="vl-center-inner"><Atom size={31} /><span>PHYSICAL<br />UNIVERSE</span></div></div>
                    {filtered.map(m => {
                      const p = nodePositions[m.index];
                      return (
                        <button key={m.id} type="button" aria-label={`${m.title}, ${STATUS_LABEL[m.status]}`} aria-pressed={selected === m.index}
                          className={`vl-map-node ${m.status} ${selected === m.index ? 'selected' : ''}`}
                          style={{ left: `${r2(p.x)}%`, top: `${r2(p.y)}%` }}
                          onMouseEnter={() => setHoverIdx(m.index)}
                          onMouseLeave={() => setHoverIdx(null)}
                          onClick={() => selectModule(m.index)}>
                          <span className="vl-node-core">{m.status === 'complete' ? <Check size={17} /> : m.status === 'active' ? <Play size={16} /> : <Lock size={14} />}</span>
                          <span className="vl-node-label">{m.title}</span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="vl-map-stage">
                    <svg className="vl-map-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                      {Array.from({ length: 4 }).map((_, row) => <line key={`r${row}`} x1="9" y1={18 + row * 22} x2="91" y2={18 + row * 22} className="branch" />)}
                      {Array.from({ length: 5 }).map((_, col) => <line key={`c${col}`} x1={12 + col * 19} y1="12" x2={12 + col * 19} y2="90" className="branch" />)}
                      <polyline points={pathPoints} className="main-path" />
                    </svg>
                    <div className="vl-map-center"><div className="vl-center-inner"><Cpu size={27} /><span>SYSTEMS<br />LABORATORY</span></div></div>
                    {filtered.map(m => {
                      const p = nodePositions[m.index];
                      return (
                        <button key={m.id} type="button" aria-label={`${m.title}, ${STATUS_LABEL[m.status]}`} aria-pressed={selected === m.index}
                          className={`vl-map-node ${m.status} ${selected === m.index ? 'selected' : ''}`}
                          style={{ left: `${r2(p.x)}%`, top: `${r2(p.y)}%` }}
                          onMouseEnter={() => setHoverIdx(m.index)}
                          onMouseLeave={() => setHoverIdx(null)}
                          onClick={() => selectModule(m.index)}>
                          <span className="vl-node-core">{m.status === 'complete' ? <Check size={17} /> : m.status === 'active' ? <Play size={16} /> : <Lock size={14} />}</span>
                          <span className="vl-node-label">{m.title}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
                {filtered.length === 0 && <div className="vl-map-empty">No matching modules. Try another search.</div>}
                <div className="vl-map-legend">
                  <span className="vl-legend-item"><i className="vl-legend-dot done" /> MASTERED</span>
                  <span className="vl-legend-item"><i className="vl-legend-dot now" /> IN PROGRESS</span>
                  <span className="vl-legend-item"><i className="vl-legend-dot" /> UPCOMING</span>
                </div>
              </section>

              <aside className="vl-inspector">
                <div>
                  <div className="vl-inspector-top">
                    <span className="vl-inspector-kicker">MODULE INSIGHT</span>
                    <span className="vl-index">
                      {String(sidebarIdx + 1).padStart(2, '0')} / {String(modules.length).padStart(2, '0')}
                    </span>
                  </div>
                  <h2>{sidebarModule.title}</h2>
                  <p className="vl-inspector-desc">{sidebarModule.desc}</p>
                </div>

                <div className="vl-art">
                  <span className="vl-art-label">CONCEPT // {sidebarModule.concept.toUpperCase()}</span>
                  <svg viewBox="0 0 320 142" aria-hidden="true">
                    {subject === 'physics' ? (
                      <>
                        <ellipse cx="160" cy="72" rx="112" ry="28" className="vl-art-orbit" />
                        <ellipse cx="160" cy="72" rx="112" ry="28" className="vl-art-orbit" transform="rotate(58 160 72)" opacity=".55" />
                        <ellipse cx="160" cy="72" rx="112" ry="28" className="vl-art-orbit" transform="rotate(-58 160 72)" opacity=".55" />
                        <circle cx="160" cy="72" r="8" fill="var(--subject-accent)" /><circle cx="269" cy="72" r="4" fill="#fff" />
                      </>
                    ) : (
                      <>
                        <path d="M55 108 L160 24 L265 108 Z M55 108 L265 108 M160 24 L160 108 M105 66 L215 66" className="vl-art-orbit" />
                        <circle cx="55" cy="108" r="5" fill="var(--subject-accent)" /><circle cx="160" cy="24" r="5" fill="var(--subject-accent)" /><circle cx="265" cy="108" r="5" fill="var(--subject-accent)" />
                      </>
                    )}
                  </svg>
                </div>

                <div className="vl-stat-grid">
                  <div className="vl-stat"><div className="vl-stat-label">Lessons</div><div className="vl-stat-value">{sidebarModule.lessons}</div></div>
                  <div className="vl-stat"><div className="vl-stat-label">Estimated time</div><div className="vl-stat-value">{sidebarModule.duration}</div></div>
                  <div className="vl-stat" style={{ gridColumn: '1 / -1' }}>
                    <div className="vl-stat-label">Pathway status</div>
                    <div
                      className="vl-stat-value"
                      style={{
                        fontSize: 13,
                        color:
                          sidebarModule.status === 'complete' ? 'var(--subject-accent)' :
                          sidebarModule.status === 'active' ? '#a98aff' :
                          '#aab5ca'
                      }}
                    >
                      {STATUS_LABEL[sidebarModule.status]}
                    </div>
                  </div>
                </div>

                <div className="vl-progress">
                  <div className="vl-progress-head"><span>MODULE PROGRESS</span><span>{sidebarModule.progress}%</span></div>
                  <div className="vl-progress-track"><div className="vl-progress-fill" style={{ width: `${sidebarModule.progress}%` }} /></div>
                </div>

                <button type="button" className="vl-action" onClick={openPreview} disabled={sidebarModule.status === 'locked'}>
                  {sidebarModule.status === 'complete' ? <RotateCcw size={15} /> : sidebarModule.status === 'active' ? <Play size={15} /> : <Lock size={15} />}
                  {sidebarModule.status === 'complete' ? 'REVISIT MODULE' : sidebarModule.status === 'active' ? 'CONTINUE LEARNING' : 'PATHWAY LOCKED'}
                  {sidebarModule.status !== 'locked' && <ArrowUpRight size={15} />}
                </button>
                {sidebarModule.status === 'locked' && (
                  <button type="button" className="vl-secondary" onClick={() => selectModule(Math.max(0, nextIndex))}>
                    Return to your active module <ChevronRight size={12} />
                  </button>
                )}
              </aside>
            </>
          )}
        </div>
      </div>

      {previewOpen && subject !== 'mathematics' && (
        <div className="vl-modal-backdrop" role="presentation" onMouseDown={e => { if (e.target === e.currentTarget) setPreviewOpen(false); }}>
          <section className="vl-modal" role="dialog" aria-modal="true" aria-labelledby="vl-modal-title">
            <button type="button" className="vl-modal-close" onClick={() => setPreviewOpen(false)} aria-label="Close preview"><X size={17} /></button>
            <div className="vl-modal-icon"><GraduationCap size={23} /></div>
            <div className="vl-inspector-kicker">LEARNING SPACE / MODULE {String(selected + 1).padStart(2, '0')}</div>
            <h3 id="vl-modal-title">{current.title}</h3>
            <p>{current.desc}</p>
            <div className="vl-modal-note"><Sparkles size={15} /> This progression interface is ready. The actual lesson experience has not been connected yet, so this preview does not pretend to start a lesson or change your progress.</div>
            <button type="button" className="vl-modal-button" onClick={() => setPreviewOpen(false)}>GOT IT — BACK TO THE ATLAS</button>
          </section>
        </div>
      )}
    </div>
  );
}