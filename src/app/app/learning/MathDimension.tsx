'use client';

import { useMemo, useState } from 'react';
import {
  Sigma, Atom, Cpu, ArrowLeft, Check, Play, Lock
} from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import type { ServerModule, SubjectKey } from '@/lib/learning/fetchModules.server';

type ModuleStatus = 'complete' | 'active' | 'locked';

interface Props {
  modules: ServerModule[];
  subject: SubjectKey;
  onSubjectChange: (key: SubjectKey) => void;
}

interface Beacon {
  module: ServerModule;
  index: number;
  x: number;
  y: number;
  state: ModuleStatus;
}

const SUBJECT_TABS: { key: SubjectKey; label: string; Icon: typeof Sigma }[] = [
  { key: 'mathematics', label: 'Mathematics', Icon: Sigma },
  { key: 'physics', label: 'Physics', Icon: Atom },
  { key: 'engineering', label: 'Engineering', Icon: Cpu }
];

const FAKE_LESSON_TITLES: Record<'en' | 'uz' | 'ru', string[]> = {
  en: ['Introduction', 'Core Concepts', 'Worked Examples', 'Applications', 'Challenge Problems', 'Mastery Check', 'Extension'],
  uz: ['Kirish', 'Asosiy tushunchalar', 'Misol yechish', "Qo'llanilishi", 'Qiyin masalalar', "O'zlashtirish sinovi", 'Kengaytirish'],
  ru: ['Введение', 'Основные концепции', 'Примеры решений', 'Применение', 'Сложные задачи', 'Проверка мастерства', 'Расширение']
};

const STATUS_TEXT: Record<ModuleStatus, string> = {
  complete: 'Mastered',
  active: 'In progress',
  locked: 'Locked'
};

export default function MathDimension({ modules, subject, onSubjectChange }: Props) {
  const { language } = useLanguage();
  const [view, setView] = useState<'compass' | 'tower'>('compass');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoverId, setHoverId] = useState<string | null>(null);

  const states: ModuleStatus[] = useMemo(
    () => modules.map((_, i) => (i === 0 ? 'complete' : i === 1 ? 'active' : 'locked')),
    [modules]
  );
  const progresses: number[] = useMemo(
    () => modules.map((_, i) => (i === 0 ? 100 : i === 1 ? 45 : 0)),
    [modules]
  );

  const loc = (m: ServerModule) => m.i18n[language] ?? m.i18n.en;

  const selectedIdx = selectedId ? modules.findIndex(m => m.id === selectedId) : -1;
  const selectedModule = selectedIdx >= 0 ? modules[selectedIdx] : null;
  const selectedState = selectedIdx >= 0 ? states[selectedIdx] : null;

  const hoverIdx = hoverId ? modules.findIndex(m => m.id === hoverId) : -1;
  const hoverModule = hoverIdx >= 0 ? modules[hoverIdx] : null;

  const overallPct = Math.round(progresses.reduce((a, b) => a + b, 0) / Math.max(1, modules.length));
  const completedCount = states.filter(s => s === 'complete').length;

  const fakeLessons = useMemo(() => {
    if (!selectedModule) return [];
    const titles = FAKE_LESSON_TITLES[language] ?? FAKE_LESSON_TITLES.en;
    return Array.from({ length: selectedModule.lessons }).map((_, i) => ({
      index: i,
      title: titles[i] ?? `Lesson ${i + 1}`,
      status: (i === 0 ? 'complete' : i === 1 ? 'active' : 'locked') as ModuleStatus
    }));
  }, [selectedModule, language]);

  const enterModule = (id: string) => {
    setSelectedId(id);
    setView('tower');
  };

  const backToCompass = () => {
    setView('compass');
  };

  return (
    <div className="math-dimension">
      <style>{`
        .math-dimension {
          --md-accent: #67f4e2;
          --md-accent-rgb: 103, 244, 226;
          --md-violet: #b69aff;
          --md-violet-rgb: 182, 154, 255;
          position: relative;
          isolation: isolate;
          min-height: calc(100vh - 110px);
          overflow: hidden;
          border-radius: 26px;
          color: #f3f6ff;
          font-family: 'Manrope', system-ui, sans-serif;
          background: #070b18;
        }
        .math-dimension * { box-sizing: border-box; }
        .math-dimension button { font: inherit; color: inherit; }

        .md-universe {
          position: absolute;
          inset: 0;
          z-index: -3;
          overflow: hidden;
          background:
            radial-gradient(ellipse at 50% 35%, rgba(var(--md-accent-rgb), 0.10), transparent 45%),
            radial-gradient(ellipse at 15% 85%, rgba(var(--md-violet-rgb), 0.10), transparent 45%),
            radial-gradient(ellipse at 85% 15%, rgba(80, 105, 190, 0.12), transparent 40%),
            linear-gradient(145deg, #0b1225 0%, #070b18 54%, #090d1c 100%);
        }
        .md-universe::before {
          content: "";
          position: absolute;
          inset: -30%;
          opacity: 0.22;
          background-image:
            radial-gradient(1px 1px at 10% 20%, #fff 98%, transparent),
            radial-gradient(1px 1px at 30% 80%, #fff 98%, transparent),
            radial-gradient(2px 2px at 70% 30%, #d9e6ff 98%, transparent),
            radial-gradient(1px 1px at 85% 72%, #fff 98%, transparent);
          background-size: 190px 170px, 230px 210px, 310px 270px, 260px 240px;
          animation: md-drift 90s linear infinite;
        }
        .md-universe::after {
          content: "";
          position: absolute;
          inset: 0;
          opacity: 0.14;
          background:
            linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px);
          background-size: 56px 56px;
          mask-image: linear-gradient(to bottom, black, transparent 85%);
        }
        @keyframes md-drift {
          to { transform: translate3d(80px, -40px, 0); }
        }

        .md-shell {
          position: relative;
          z-index: 1;
          padding: clamp(14px, 2vw, 26px);
          max-width: 1280px;
          margin: 0 auto;
        }

        /* Tabs */
        .md-tabs {
          display: flex;
          gap: 6px;
          padding: 8px;
          border: 1px solid rgba(177, 197, 255, 0.12);
          border-radius: 16px;
          background: rgba(12, 18, 35, 0.72);
          backdrop-filter: blur(18px);
          margin-bottom: 18px;
          width: fit-content;
        }
        .md-tab {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 10px 14px;
          border: 1px solid transparent;
          border-radius: 10px;
          background: transparent;
          color: #8792aa;
          cursor: pointer;
          font-size: 12px;
          font-weight: 700;
          transition: 0.2s;
        }
        .md-tab:hover { color: #fff; background: rgba(255,255,255,0.045); }
        .md-tab.active {
          color: var(--md-accent);
          border-color: rgba(var(--md-accent-rgb), 0.3);
          background: rgba(var(--md-accent-rgb), 0.09);
        }

        /* View entrance animations */
        .md-view { animation: md-enter 0.45s ease forwards; }
        @keyframes md-enter {
          from { opacity: 0; transform: scale(0.94); }
          to { opacity: 1; transform: scale(1); }
        }

        /* Compass view */
        .md-compass-header {
          text-align: center;
          padding: 8px 0 20px;
        }
        .md-compass-header h2 {
          margin: 0 0 8px;
          font-family: 'Space Grotesk', sans-serif;
          font-size: clamp(22px, 2.4vw, 30px);
          font-weight: 600;
          letter-spacing: -0.6px;
          color: #fff;
        }
        .md-compass-header p {
          margin: 0;
          font-family: 'DM Mono', monospace;
          font-size: 10px;
          letter-spacing: 1.4px;
          color: #7d8aa3;
          text-transform: uppercase;
        }

        .md-compass-wrap {
          display: grid;
          place-items: center;
          padding: 8px 0 16px;
        }
        .md-compass-svg {
          width: min(600px, 92vw);
          height: auto;
          overflow: visible;
        }
        .md-beacon {
          cursor: pointer;
          transition: transform 0.2s ease;
          transform-origin: center;
          transform-box: fill-box;
        }
        .md-beacon:hover { transform: scale(1.08); }
        .md-beacon-active-ring {
          animation: md-beacon-pulse 2.4s ease-in-out infinite;
        }
        @keyframes md-beacon-pulse {
          0%, 100% { opacity: 0.3; }
          50% { opacity: 0.8; }
        }

        .md-compass-legend {
          display: flex;
          justify-content: center;
          gap: 22px;
          margin-top: 12px;
          font-family: 'DM Mono', monospace;
          font-size: 9px;
          letter-spacing: 1px;
          color: #7d8aa3;
        }
        .md-compass-legend span { display: inline-flex; align-items: center; gap: 6px; }
        .md-legend-dot {
          width: 7px; height: 7px; border-radius: 50%;
          display: inline-block;
        }
        .md-legend-dot.complete { background: var(--md-accent); }
        .md-legend-dot.active { background: var(--md-violet); }
        .md-legend-dot.locked { background: #3d4a63; }

        /* Tower view */
        .md-tower-view { animation: md-enter-tower 0.55s ease forwards; }
        @keyframes md-enter-tower {
          from { opacity: 0; transform: scale(1.06); }
          to { opacity: 1; transform: scale(1); }
        }

        .md-back {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 8px 12px;
          border: 1px solid rgba(177,197,255,0.15);
          border-radius: 10px;
          background: rgba(12,18,35,0.6);
          color: #a0aec6;
          cursor: pointer;
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 0.3px;
          transition: 0.2s;
        }
        .md-back:hover { color: #fff; border-color: rgba(var(--md-accent-rgb), 0.4); }

        .md-tower-header {
          margin-top: 22px;
          max-width: 640px;
        }
        .md-tower-eyebrow {
          font-family: 'DM Mono', monospace;
          font-size: 9px;
          letter-spacing: 1.8px;
          color: var(--md-accent);
          text-transform: uppercase;
        }
        .md-tower-header h2 {
          margin: 8px 0 10px;
          font-family: 'Space Grotesk', sans-serif;
          font-size: clamp(26px, 3vw, 38px);
          font-weight: 600;
          letter-spacing: -1.2px;
          line-height: 1.05;
          color: #fff;
        }
        .md-tower-header p {
          margin: 0;
          font-size: 13px;
          line-height: 1.7;
          color: #9ca8bf;
          max-width: 560px;
        }

        .md-tower-progress {
          margin-top: 24px;
          max-width: 640px;
        }
        .md-tower-progress-bar {
          height: 4px;
          border-radius: 99px;
          background: rgba(255,255,255,0.08);
          overflow: hidden;
        }
        .md-tower-progress-fill {
          height: 100%;
          background: linear-gradient(90deg,
            rgba(var(--md-accent-rgb), 0.6),
            var(--md-accent)
          );
          box-shadow: 0 0 12px rgba(var(--md-accent-rgb), 0.5);
          transition: width 0.4s ease;
        }
        .md-tower-progress-label {
          margin-top: 8px;
          font-family: 'DM Mono', monospace;
          font-size: 9px;
          letter-spacing: 1.2px;
          color: #7d8aa3;
        }

        .md-tower-list {
          list-style: none;
          margin: 28px 0 0;
          padding: 0;
          max-width: 640px;
        }
        .md-lesson {
          position: relative;
          display: flex;
          align-items: center;
          gap: 20px;
          padding: 20px 0 20px 76px;
          min-height: 80px;
        }
        .md-lesson:not(:first-child)::before {
          content: "";
          position: absolute;
          left: 28px;
          top: -50%;
          height: 100%;
          width: 2px;
          transform: translateX(-50%);
          background: rgba(255,255,255,0.08);
          z-index: 0;
        }
        .md-lesson.complete:not(:first-child)::before {
          background: var(--md-accent);
          box-shadow: 0 0 8px rgba(var(--md-accent-rgb), 0.4);
        }
        .md-lesson.active:not(:first-child)::before {
          background: linear-gradient(to bottom, var(--md-accent) 0%, var(--md-violet) 100%);
          box-shadow: 0 0 8px rgba(var(--md-violet-rgb), 0.3);
        }

        .md-dot {
          position: absolute;
          left: 10px;
          top: 50%;
          transform: translateY(-50%);
          width: 36px;
          height: 36px;
          border-radius: 50%;
          display: grid;
          place-items: center;
          font-family: 'Space Grotesk', sans-serif;
          font-weight: 700;
          font-size: 13px;
          z-index: 1;
        }
        .md-lesson.complete .md-dot {
          background: var(--md-accent);
          color: #05070D;
          box-shadow: 0 0 14px rgba(var(--md-accent-rgb), 0.5);
        }
        .md-lesson.active .md-dot {
          background: rgba(var(--md-violet-rgb), 0.15);
          color: var(--md-violet);
          border: 2px solid var(--md-violet);
          box-shadow: 0 0 18px rgba(var(--md-violet-rgb), 0.5);
          animation: md-lesson-pulse 2.4s ease-in-out infinite;
        }
        .md-lesson.locked .md-dot {
          background: rgba(255,255,255,0.03);
          color: #5a6b8a;
          border: 1px solid rgba(var(--md-accent-rgb), 0.15);
        }
        @keyframes md-lesson-pulse {
          0%, 100% { box-shadow: 0 0 14px rgba(var(--md-violet-rgb), 0.4); }
          50% { box-shadow: 0 0 26px rgba(var(--md-violet-rgb), 0.75); }
        }

        .md-lesson-info {
          flex: 1;
          min-width: 0;
        }
        .md-lesson-title {
          display: flex;
          align-items: baseline;
          gap: 10px;
          font-family: 'Space Grotesk', sans-serif;
          font-size: 16px;
          font-weight: 600;
          letter-spacing: -0.2px;
          color: #fff;
        }
        .md-lesson-num {
          font-family: 'DM Mono', monospace;
          font-size: 10px;
          letter-spacing: 1.4px;
          color: #5a6b8a;
        }
        .md-lesson.locked .md-lesson-title { color: #5d6b83; }
        .md-lesson.locked .md-lesson-num { color: #4a566b; }
        .md-lesson-status {
          margin-top: 4px;
          font-family: 'DM Mono', monospace;
          font-size: 9px;
          letter-spacing: 1.4px;
          text-transform: uppercase;
          color: #7d8aa3;
        }
        .md-lesson.complete .md-lesson-status { color: var(--md-accent); }
        .md-lesson.active .md-lesson-status { color: var(--md-violet); }

        @media (prefers-reduced-motion: reduce) {
          .math-dimension *,
          .math-dimension *::before,
          .math-dimension *::after {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>

      <div className="md-universe" />
      <div className="md-shell">
        <div className="md-tabs" role="tablist" aria-label="Learning subjects">
          {SUBJECT_TABS.map(t => {
            const Icon = t.Icon;
            return (
              <button
                key={t.key}
                type="button"
                role="tab"
                aria-selected={subject === t.key}
                className={`md-tab ${subject === t.key ? 'active' : ''}`}
                onClick={() => onSubjectChange(t.key)}
              >
                <Icon size={14} /> {t.label}
              </button>
            );
          })}
        </div>

        {view === 'compass' ? (
          <div key="compass" className="md-view">
            <div className="md-compass-header">
              <h2>
                {hoverModule ? loc(hoverModule).title : 'Explore the mathematical universe'}
              </h2>
              <p>
                {hoverModule
                  ? `MODULE ${String(hoverModule.position + 1).padStart(2, '0')} · ${STATUS_TEXT[states[hoverIdx]]} · ${hoverModule.lessons} LESSONS`
                  : `${completedCount} OF ${modules.length} MASTERED · ${overallPct}% COMPLETE`}
              </p>
            </div>

            <div className="md-compass-wrap">
              <svg viewBox="0 0 500 500" className="md-compass-svg" aria-label="Mathematical compass">
                {/* Outer decorative ring */}
                <circle cx="250" cy="250" r="228" fill="none" stroke="rgba(103,244,226,0.06)" strokeWidth="1" />

                {/* Tick marks */}
                {Array.from({ length: 72 }).map((_, i) => {
                  const a = (i * 5 * Math.PI) / 180;
                  const isLong = i % 9 === 0;
                  const r1 = 228;
                  const r2 = 228 - (isLong ? 14 : 8);
                  return (
                    <line
                      key={i}
                      x1={250 + r1 * Math.cos(a)}
                      y1={250 + r1 * Math.sin(a)}
                      x2={250 + r2 * Math.cos(a)}
                      y2={250 + r2 * Math.sin(a)}
                      stroke={isLong ? 'rgba(103,244,226,0.35)' : 'rgba(103,244,226,0.13)'}
                      strokeWidth={isLong ? 1.2 : 1}
                    />
                  );
                })}

                {/* Progress ring — background */}
                <circle cx="250" cy="250" r="205" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="3" />
                {/* Progress ring — fill */}
                <circle
                  cx="250" cy="250" r="205"
                  fill="none"
                  stroke="var(--md-accent)"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeDasharray={`${(overallPct / 100) * 2 * Math.PI * 205} ${2 * Math.PI * 205}`}
                  transform="rotate(-90 250 250)"
                  style={{ filter: 'drop-shadow(0 0 6px rgba(103,244,226,0.55))' }}
                />

                {/* Spokes */}
                {modules.map((m, i) => {
                  const angle = -Math.PI / 2 + (i * 2 * Math.PI) / modules.length;
                  const x = 250 + 170 * Math.cos(angle);
                  const y = 250 + 170 * Math.sin(angle);
                  const state = states[i];
                  return (
                    <line
                      key={`spoke-${m.id}`}
                      x1={250} y1={250}
                      x2={x} y2={y}
                      stroke={
                        state === 'locked'
                          ? 'rgba(103,244,226,0.08)'
                          : state === 'complete'
                          ? 'rgba(103,244,226,0.35)'
                          : 'rgba(182,154,255,0.35)'
                      }
                      strokeWidth={state === 'complete' ? 1.5 : 1}
                      strokeDasharray={state === 'locked' ? '2 4' : undefined}
                    />
                  );
                })}

                {/* Beacons */}
                {modules.map((m, i) => {
                  const angle = -Math.PI / 2 + (i * 2 * Math.PI) / modules.length;
                  const x = 250 + 170 * Math.cos(angle);
                  const y = 250 + 170 * Math.sin(angle);
                  const state = states[i];
                  const fill =
                    state === 'complete' ? 'rgba(103,244,226,0.92)' :
                    state === 'active' ? 'rgba(182,154,255,0.92)' :
                    'rgba(18,26,44,0.95)';
                  const stroke =
                    state === 'complete' ? '#67f4e2' :
                    state === 'active' ? '#b69aff' :
                    'rgba(103,244,226,0.22)';
                  const textColor =
                    state === 'complete' ? '#05070D' :
                    state === 'active' ? '#ffffff' :
                    '#5a6b8a';
                  const filter =
                    state === 'complete'
                      ? 'drop-shadow(0 0 8px rgba(103,244,226,0.6))'
                      : state === 'active'
                      ? 'drop-shadow(0 0 12px rgba(182,154,255,0.7))'
                      : 'none';

                  return (
                    <g
                      key={m.id}
                      className={`md-beacon ${state}`}
                      onMouseEnter={() => setHoverId(m.id)}
                      onMouseLeave={() => setHoverId(null)}
                      onClick={() => enterModule(m.id)}
                      role="button"
                      aria-label={`${loc(m).title} — ${STATUS_TEXT[state]}`}
                    >
                      {/* hitbox */}
                      <circle cx={x} cy={y} r="30" fill="transparent" />
                      {/* pulse ring for active */}
                      {state === 'active' && (
                        <circle
                          cx={x} cy={y} r="28"
                          fill="none"
                          stroke="rgba(182,154,255,0.5)"
                          strokeWidth="1.5"
                          className="md-beacon-active-ring"
                        />
                      )}
                      {/* main beacon */}
                      <circle
                        cx={x} cy={y} r="22"
                        fill={fill}
                        stroke={stroke}
                        strokeWidth="1.5"
                        style={{ filter }}
                      />
                      <text
                        x={x} y={y}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fontFamily="'Space Grotesk', sans-serif"
                        fontWeight="700"
                        fontSize="15"
                        fill={textColor}
                        style={{ pointerEvents: 'none' }}
                      >
                        {m.position + 1}
                      </text>
                    </g>
                  );
                })}

                {/* Center axiom */}
                <circle cx="250" cy="250" r="40" fill="rgba(103,244,226,0.06)" stroke="rgba(103,244,226,0.25)" strokeWidth="1" />
                <circle
                  cx="250" cy="250" r="26"
                  fill="rgba(103,244,226,0.14)"
                  stroke="var(--md-accent)"
                  strokeWidth="1.5"
                  style={{ filter: 'drop-shadow(0 0 12px rgba(103,244,226,0.4))' }}
                />
                <text
                  x="250" y="250"
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontFamily="'Space Grotesk', sans-serif"
                  fontWeight="700"
                  fontSize="20"
                  fill="var(--md-accent)"
                >
                  Σ
                </text>
              </svg>
            </div>

            <div className="md-compass-legend">
              <span><i className="md-legend-dot complete" /> Mastered</span>
              <span><i className="md-legend-dot active" /> In progress</span>
              <span><i className="md-legend-dot locked" /> Locked</span>
            </div>
          </div>
        ) : selectedModule && selectedState ? (
          <div key="tower" className="md-tower-view">
            <button type="button" className="md-back" onClick={backToCompass}>
              <ArrowLeft size={14} /> Back to compass
            </button>

            <div className="md-tower-header">
              <div className="md-tower-eyebrow">
                MODULE {String(selectedModule.position + 1).padStart(2, '0')} · {STATUS_TEXT[selectedState]}
              </div>
              <h2>{loc(selectedModule).title}</h2>
              <p>{loc(selectedModule).desc}</p>
            </div>

            <div className="md-tower-progress">
              <div className="md-tower-progress-bar">
                <div
                  className="md-tower-progress-fill"
                  style={{
                    width: `${Math.round(
                      (fakeLessons.filter(l => l.status === 'complete').length /
                        Math.max(1, fakeLessons.length)) * 100
                    )}%`
                  }}
                />
              </div>
              <div className="md-tower-progress-label">
                {fakeLessons.filter(l => l.status === 'complete').length} OF {fakeLessons.length} LESSONS MASTERED
              </div>
            </div>

            <ol className="md-tower-list">
              {fakeLessons.map(l => (
                <li key={l.index} className={`md-lesson ${l.status}`}>
                  <div className="md-dot">
                    {l.status === 'complete' ? <Check size={16} /> :
                     l.status === 'active' ? <Play size={14} /> :
                     <Lock size={13} />}
                  </div>
                  <div className="md-lesson-info">
                    <div className="md-lesson-title">
                      <span className="md-lesson-num">{String(l.index + 1).padStart(2, '0')}</span>
                      {l.title}
                    </div>
                    <div className="md-lesson-status">
                      {l.status === 'complete' ? 'MASTERED' :
                       l.status === 'active' ? 'IN PROGRESS' :
                       'LOCKED'}
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        ) : null}
      </div>
    </div>
  );
}