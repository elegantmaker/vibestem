'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import type { DimensionProps } from '../types';

const MATH_LESSONS = 7;

const LESSON_TITLES: Record<'en' | 'uz' | 'ru', string[]> = {
  en: ['Foundations', 'Core Concepts', 'Worked Examples', 'Applications', 'Practice', 'Mastery Check', 'Extensions'],
  uz: ['Asoslar', 'Asosiy tushunchalar', 'Misol yechish', "Qo'llanilishi", 'Mashq', "O'zlashtirish sinovi", 'Kengaytirish'],
  ru: ['Основы', 'Основные концепции', 'Примеры решений', 'Применение', 'Практика', 'Проверка мастерства', 'Расширение']
};

/** Round to 2 decimals — makes SSR/client geometry deterministic. */
const r2 = (n: number) => Math.round(n * 100) / 100;

function fakeLessonStatus(
  j: number,
  moduleStatus: 'complete' | 'active' | 'locked'
): 'complete' | 'active' | 'locked' {
  if (moduleStatus === 'complete') return 'complete';
  if (moduleStatus === 'locked') return 'locked';
  if (j === 0) return 'complete';
  if (j === 1) return 'active';
  return 'locked';
}

export function MathDimension({
  modules,
  onSelectIndex,
  onHoverIdx
}: DimensionProps) {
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