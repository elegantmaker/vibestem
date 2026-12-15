'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  FlaskConical,
  Sigma,
  Waves,
  Cog,
  BrainCircuit,
  Gamepad2,
  Eye,
  SlidersHorizontal,
  Sparkles,
  Lightbulb,
  ArrowRight,
  ChevronRight,
} from 'lucide-react';

interface LabModule {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  formula: string;
  metric: string;
  href: string;
  accent: string;
  accentSoft: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  visualType: 'lab' | 'math' | 'physics' | 'engineering' | 'cognitive' | 'simulation';
}

const LAB_MODULES: LabModule[] = [
  {
    id: 'labs',
    code: 'MOD // 01',
    title: 'Interaktiv ilmiy laboratoriyalar',
    subtitle: 'Tajriba parametrlarini real vaqtda boshqaring va natijalarni jonli kuzating.',
    formula: 'ΔG = ΔH − TΔS',
    metric: '60 FPS REAL-TIME SOLVER',
    href: '/login',
    accent: '#38bdf8',
    accentSoft: 'rgba(56, 189, 248, 0.16)',
    icon: FlaskConical,
    visualType: 'lab',
  },
  {
    id: 'math',
    code: 'MOD // 02',
    title: 'Vizual matematika',
    subtitle: 'Funksiyalar, vektorlar va fazoviy geometriya shakllarini harakatda kashf eting.',
    formula: 'f(x, t) = A·sin(kx − ωt)',
    metric: 'PARAMETRIC ENGINE',
    href: '/login',
    accent: '#a78bfa',
    accentSoft: 'rgba(167, 139, 250, 0.16)',
    icon: Sigma,
    visualType: 'math',
  },
  {
    id: 'physics',
    code: 'MOD // 03',
    title: 'Fizika tajribalari',
    subtitle: 'To‘lqin interferensiyasi, optika va mexanika qonunlarini amalda sinab ko‘ring.',
    formula: '∇ × E = −∂B / ∂t',
    metric: 'WAVE & FIELD SANDBOX',
    href: '/login',
    accent: '#22d3ee',
    accentSoft: 'rgba(34, 211, 238, 0.16)',
    icon: Waves,
    visualType: 'physics',
  },
  {
    id: 'engineering',
    code: 'MOD // 04',
    title: 'Muhandislik akademiyasi',
    subtitle: 'Elektr zanjirlari, mexanik uzatmalar va tizim arxitekturasini loyihalang.',
    formula: 'V(t) = I·R + L·(dI/dt)',
    metric: 'CIRCUIT & CAD STUDIO',
    href: '/login',
    accent: '#60a5fa',
    accentSoft: 'rgba(96, 165, 250, 0.16)',
    icon: Cog,
    visualType: 'engineering',
  },
  {
    id: 'training',
    code: 'MOD // 05',
    title: 'Aqlli mashqlar',
    subtitle: 'Har bir xatoni vizual tahlil bilan tushuntiruvchi adaptiv muammolar tizimi.',
    formula: 'P(A|B) = P(B|A)P(A)/P(B)',
    metric: 'ADAPTIVE DIAGNOSTICS',
    href: '/login',
    accent: '#34d399',
    accentSoft: 'rgba(52, 211, 153, 0.16)',
    icon: BrainCircuit,
    visualType: 'cognitive',
  },
  {
    id: 'games',
    code: 'MOD // 06',
    title: 'Ta’limiy o‘yinlar',
    subtitle: 'Fizika va mantiq qonunlariga asoslangan ilmiy missiyalar orqali o‘rganing.',
    formula: 'E_k + E_p = const',
    metric: 'INTERACTIVE CHALLENGES',
    href: '/login',
    accent: '#f472b6',
    accentSoft: 'rgba(244, 114, 182, 0.16)',
    icon: Gamepad2,
    visualType: 'simulation',
  },
];

interface DiscoveryStep {
  step: string;
  title: string;
  description: string;
  equation: string;
  tag: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
}

const DISCOVERY_STEPS: DiscoveryStep[] = [
  {
    step: '01',
    title: 'Ko‘ring',
    description: 'Mavhum g‘oyalarni aniq shakl va harakatga aylantiring.',
    equation: 'ψ(x, 0) → Visual Field',
    tag: 'OBSERVE',
    icon: Eye,
  },
  {
    step: '02',
    title: 'Tajriba qiling',
    description: 'O‘zgaruvchilarni o‘zgartiring va nima bo‘layotganini kuzating.',
    equation: '∂f / ∂x ≠ 0',
    tag: 'MANIPULATE',
    icon: SlidersHorizontal,
  },
  {
    step: '03',
    title: 'Kashf eting',
    description: 'Darsliklar faqat tasvirlaydigan qonuniyatlarni toping.',
    equation: '∑ F = m · a',
    tag: 'DISCOVER',
    icon: Sparkles,
  },
  {
    step: '04',
    title: 'Tushuning',
    description: 'Faqat yodlangan formulalar emas, haqiqiy intuitsiya yarating.',
    equation: 'Intuition ⊃ Memorization',
    tag: 'INTERNALIZE',
    icon: Lightbulb,
  },
];

function ModuleMicroSchematic({
  type,
  accent,
  active,
}: {
  type: LabModule['visualType'];
  accent: string;
  active: boolean;
}) {
  if (type === 'math') {
    return (
      <svg className="vs-schematic" viewBox="0 0 180 64" fill="none" aria-hidden="true">
        <line x1="10" y1="32" x2="170" y2="32" stroke="rgba(148,163,184,0.18)" strokeWidth="1" />
        <line x1="90" y1="6" x2="90" y2="58" stroke="rgba(148,163,184,0.18)" strokeWidth="1" />
        <path
          d="M12 32 C 32 6, 52 6, 72 32 S 112 58, 132 32 S 158 10, 168 32"
          stroke={accent}
          strokeWidth={active ? '2.2' : '1.4'}
          strokeLinecap="round"
          className="vs-wave-stroke"
        />
        <circle cx="72" cy="32" r="3" fill={accent} />
        <circle cx="132" cy="32" r="3" fill={accent} />
      </svg>
    );
  }

  if (type === 'physics') {
    return (
      <svg className="vs-schematic" viewBox="0 0 180 64" fill="none" aria-hidden="true">
        {[14, 24, 34, 44].map((r, i) => (
          <circle
            key={i}
            cx="64"
            cy="32"
            r={r}
            stroke={accent}
            strokeOpacity={0.22 + i * 0.14}
            strokeWidth="1.2"
            strokeDasharray={i % 2 === 0 ? '4 4' : undefined}
          />
        ))}
        {[14, 24, 34].map((r, i) => (
          <circle
            key={'b' + i}
            cx="116"
            cy="32"
            r={r}
            stroke={accent}
            strokeOpacity={0.2 + i * 0.12}
            strokeWidth="1.1"
          />
        ))}
      </svg>
    );
  }

  if (type === 'engineering') {
    return (
      <svg className="vs-schematic" viewBox="0 0 180 64" fill="none" aria-hidden="true">
        <path
          d="M12 44 H48 L58 20 H88 L98 44 H132 L144 26 H168"
          stroke={accent}
          strokeWidth={active ? '2' : '1.3'}
          strokeLinejoin="round"
        />
        <circle cx="48" cy="44" r="3" fill={accent} />
        <circle cx="88" cy="20" r="3" fill={accent} />
        <circle cx="132" cy="44" r="3" fill={accent} />
      </svg>
    );
  }

  if (type === 'lab') {
    return (
      <svg className="vs-schematic" viewBox="0 0 180 64" fill="none" aria-hidden="true">
        <ellipse cx="90" cy="32" rx="54" ry="16" stroke={accent} strokeOpacity="0.45" strokeWidth="1.2" />
        <ellipse
          cx="90"
          cy="32"
          rx="54"
          ry="16"
          transform="rotate(32 90 32)"
          stroke={accent}
          strokeOpacity="0.32"
          strokeWidth="1.2"
        />
        <ellipse
          cx="90"
          cy="32"
          rx="54"
          ry="16"
          transform="rotate(-32 90 32)"
          stroke={accent}
          strokeOpacity="0.32"
          strokeWidth="1.2"
        />
        <circle cx="90" cy="32" r="5" fill={accent} />
      </svg>
    );
  }

  if (type === 'cognitive') {
    return (
      <svg className="vs-schematic" viewBox="0 0 180 64" fill="none" aria-hidden="true">
        {[
          [28, 18],
          [28, 46],
          [90, 14],
          [90, 32],
          [90, 50],
          [152, 24],
          [152, 40],
        ].map(([x, y], idx) => (
          <circle key={idx} cx={x} cy={y} r="3.2" fill={accent} fillOpacity="0.85" />
        ))}
        <path
          d="M28 18 L90 14 L152 24 M28 18 L90 32 L152 40 M28 46 L90 32 M28 46 L90 50 L152 40"
          stroke={accent}
          strokeOpacity="0.35"
          strokeWidth="1.1"
        />
      </svg>
    );
  }

  return (
    <svg className="vs-schematic" viewBox="0 0 180 64" fill="none" aria-hidden="true">
      <path
        d="M16 52 Q 86 2, 162 48"
        stroke={accent}
        strokeWidth={active ? '2' : '1.4'}
        strokeDasharray="5 4"
      />
      <circle cx="16" cy="52" r="3.5" fill={accent} />
      <circle cx="88" cy="24" r="4" fill={accent} />
      <circle cx="162" cy="48" r="3" stroke={accent} strokeWidth="1.5" />
    </svg>
  );
}

export function StreamlinedShowcase() {
  const [hoveredModule, setHoveredModule] = useState<string | null>(null);
  const [activeStep, setActiveStep] = useState<number>(0);
  const pipelineRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % DISCOVERY_STEPS.length);
    }, 2800);
    return () => clearInterval(interval);
  }, []);

  const handleCardMouseMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    e.currentTarget.style.setProperty('--mx', `${x}px`);
    e.currentTarget.style.setProperty('--my', `${y}px`);
  };

  return (
    <div className="vs-showcase-wrap">
      <style>{`
        .vs-showcase-wrap {
          position: relative;
          overflow: hidden;
          padding: 40px 24px 96px;
          background:
            radial-gradient(ellipse 75% 40% at 50% 0%, rgba(56, 189, 248, 0.08) 0%, transparent 70%),
            radial-gradient(ellipse 65% 45% at 50% 100%, rgba(99, 102, 241, 0.08) 0%, transparent 70%);
        }

        .vs-backdrop-grid {
          position: absolute;
          inset: 0;
          pointer-events: none;
          opacity: 0.32;
          background-image:
            linear-gradient(rgba(148, 163, 184, 0.06) 1px, transparent 1px),
            linear-gradient(90deg, rgba(148, 163, 184, 0.06) 1px, transparent 1px);
          background-size: 64px 64px;
          mask-image: radial-gradient(ellipse 80% 70% at 50% 50%, #000 35%, transparent 100%);
          -webkit-mask-image: radial-gradient(ellipse 80% 70% at 50% 50%, #000 35%, transparent 100%);
        }

        .vs-container {
          position: relative;
          z-index: 2;
          max-width: 1180px;
          margin: 0 auto;
        }

        .vs-section-head {
          text-align: center;
          max-width: 720px;
          margin: 0 auto 48px;
        }

        .vs-kicker {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 6px 14px;
          border-radius: 999px;
          background: rgba(15, 23, 42, 0.72);
          border: 1px solid rgba(56, 189, 248, 0.25);
          box-shadow: 0 0 24px rgba(56, 189, 248, 0.1);
          font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
          font-size: 11px;
          letter-spacing: 1.8px;
          text-transform: uppercase;
          color: #7dd3fc;
          margin-bottom: 18px;
        }

        .vs-kicker-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #38bdf8;
          box-shadow: 0 0 10px #38bdf8;
        }

        .vs-heading {
          font-size: clamp(28px, 4vw, 42px);
          font-weight: 800;
          letter-spacing: -0.025em;
          line-height: 1.15;
          color: #f8fafc;
        }

        .vs-heading-accent {
          background: linear-gradient(95deg, #f8fafc 0%, #7dd3fc 52%, #818cf8 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .vs-subtext {
          margin-top: 14px;
          font-size: 16px;
          line-height: 1.6;
          color: rgba(148, 163, 184, 0.9);
        }

        .vs-modules-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 20px;
        }

        .vs-module-card {
          --mx: 50%;
          --my: 50%;
          position: relative;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          min-height: 236px;
          padding: 24px;
          border-radius: 20px;
          text-decoration: none;
          background: linear-gradient(165deg, rgba(11, 20, 40, 0.78) 0%, rgba(5, 10, 22, 0.9) 100%);
          border: 1px solid rgba(148, 163, 184, 0.16);
          box-shadow:
            0 18px 44px -16px rgba(0, 0, 0, 0.7),
            0 1px 0 rgba(255, 255, 255, 0.08) inset;
          backdrop-filter: blur(18px);
          -webkit-backdrop-filter: blur(18px);
          overflow: hidden;
          transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.25s ease, box-shadow 0.25s ease;
        }

        .vs-module-card::before {
          content: '';
          position: absolute;
          inset: 0;
          background: radial-gradient(
            320px circle at var(--mx) var(--my),
            var(--card-glow, rgba(56, 189, 248, 0.16)),
            transparent 70%
          );
          opacity: 0;
          transition: opacity 0.3s ease;
          pointer-events: none;
        }

        .vs-module-card:hover {
          transform: translateY(-4px);
          border-color: rgba(125, 211, 252, 0.42);
          box-shadow:
            0 24px 54px -14px rgba(0, 0, 0, 0.8),
            0 0 36px -8px var(--card-glow, rgba(56, 189, 248, 0.28)),
            0 1px 0 rgba(255, 255, 255, 0.16) inset;
        }

        .vs-module-card:hover::before {
          opacity: 1;
        }

        .vs-card-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }

        .vs-icon-badge {
          width: 44px;
          height: 44px;
          border-radius: 13px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          background: rgba(15, 23, 42, 0.85);
          border: 1px solid rgba(148, 163, 184, 0.22);
          box-shadow: 0 1px 0 rgba(255, 255, 255, 0.08) inset;
          transition: transform 0.25s ease, border-color 0.25s ease;
        }

        .vs-module-card:hover .vs-icon-badge {
          transform: scale(1.06);
          border-color: var(--card-accent, #38bdf8);
        }

        .vs-code-tag {
          font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
          font-size: 10.5px;
          letter-spacing: 1.4px;
          color: rgba(148, 163, 184, 0.72);
          padding: 4px 9px;
          border-radius: 999px;
          background: rgba(2, 6, 17, 0.65);
          border: 1px solid rgba(148, 163, 184, 0.14);
        }

        .vs-schematic-wrap {
          margin: 14px 0 10px;
          height: 54px;
          border-radius: 12px;
          background: rgba(2, 6, 17, 0.52);
          border: 1px solid rgba(148, 163, 184, 0.1);
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 12px;
          overflow: hidden;
        }

        .vs-schematic {
          width: 145px;
          height: 50px;
          flex-shrink: 0;
        }

        .vs-formula-chip {
          font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
          font-size: 11px;
          color: rgba(226, 232, 240, 0.78);
          white-space: nowrap;
        }

        .vs-card-title {
          font-size: 18px;
          font-weight: 700;
          letter-spacing: -0.01em;
          color: #f8fafc;
          margin-top: 4px;
        }

        .vs-card-desc {
          margin-top: 6px;
          font-size: 13.5px;
          line-height: 1.5;
          color: rgba(148, 163, 184, 0.85);
        }

        .vs-card-foot {
          margin-top: 16px;
          padding-top: 12px;
          border-top: 1px solid rgba(148, 163, 184, 0.12);
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
          font-size: 10.5px;
          letter-spacing: 1.2px;
          color: rgba(148, 163, 184, 0.75);
        }

        .vs-launch-hint {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          font-weight: 600;
          color: var(--card-accent, #38bdf8);
          transition: transform 0.2s ease;
        }

        .vs-module-card:hover .vs-launch-hint {
          transform: translateX(3px);
        }

        .vs-divider-beam {
          position: relative;
          max-width: 820px;
          height: 1px;
          margin: 84px auto;
          background: linear-gradient(
            90deg,
            transparent 0%,
            rgba(56, 189, 248, 0.35) 35%,
            rgba(129, 140, 248, 0.45) 65%,
            transparent 100%
          );
        }

        .vs-divider-beam::after {
          content: '';
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 10px;
          height: 10px;
          border-radius: 50%;
          background: #38bdf8;
          box-shadow: 0 0 18px #38bdf8, 0 0 36px rgba(56, 189, 248, 0.6);
        }

        .vs-pipeline-shell {
          position: relative;
          border-radius: 26px;
          padding: 44px 36px 40px;
          background: linear-gradient(170deg, rgba(10, 19, 38, 0.82) 0%, rgba(4, 8, 20, 0.94) 100%);
          border: 1px solid rgba(125, 211, 252, 0.2);
          box-shadow:
            0 30px 80px -20px rgba(0, 0, 0, 0.8),
            0 1px 0 rgba(255, 255, 255, 0.1) inset;
          backdrop-filter: blur(22px);
        }

        .vs-pipeline-grid {
          position: relative;
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 18px;
          margin-top: 38px;
        }

        .vs-pipeline-track {
          position: absolute;
          top: 34px;
          left: 10%;
          right: 10%;
          height: 2px;
          background: rgba(148, 163, 184, 0.16);
          z-index: 0;
        }

        .vs-pipeline-progress {
          height: 100%;
          background: linear-gradient(90deg, #38bdf8, #818cf8);
          box-shadow: 0 0 14px rgba(56, 189, 248, 0.7);
          transition: width 0.55s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .vs-step-card {
          position: relative;
          z-index: 1;
          padding: 22px 20px;
          border-radius: 18px;
          background: rgba(6, 13, 28, 0.84);
          border: 1px solid rgba(148, 163, 184, 0.16);
          cursor: pointer;
          transition: transform 0.25s ease, border-color 0.25s ease, background 0.25s ease, box-shadow 0.25s ease;
        }

        .vs-step-card.is-active {
          transform: translateY(-4px);
          background: linear-gradient(165deg, rgba(14, 30, 62, 0.92) 0%, rgba(7, 15, 34, 0.96) 100%);
          border-color: rgba(56, 189, 248, 0.5);
          box-shadow:
            0 18px 40px -14px rgba(14, 165, 233, 0.35),
            0 1px 0 rgba(224, 242, 254, 0.2) inset;
        }

        .vs-step-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 18px;
        }

        .vs-step-icon {
          width: 42px;
          height: 42px;
          border-radius: 12px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          background: rgba(15, 23, 42, 0.92);
          border: 1px solid rgba(56, 189, 248, 0.28);
          color: #38bdf8;
          transition: all 0.25s ease;
        }

        .vs-step-card.is-active .vs-step-icon {
          background: linear-gradient(135deg, #38bdf8, #0284c7);
          color: #031220;
          border-color: rgba(224, 242, 254, 0.7);
          box-shadow: 0 0 20px rgba(56, 189, 248, 0.55);
        }

        .vs-step-num {
          font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
          font-size: 11px;
          letter-spacing: 1.5px;
          color: rgba(125, 211, 252, 0.7);
        }

        .vs-step-title {
          font-size: 18px;
          font-weight: 700;
          color: #f8fafc;
        }

        .vs-step-desc {
          margin-top: 8px;
          font-size: 13.5px;
          line-height: 1.55;
          color: rgba(148, 163, 184, 0.88);
        }

        .vs-step-eq {
          margin-top: 16px;
          padding: 7px 10px;
          border-radius: 9px;
          background: rgba(2, 6, 17, 0.7);
          border: 1px solid rgba(148, 163, 184, 0.12);
          font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
          font-size: 11px;
          color: #7dd3fc;
        }

        .vs-cta-strip {
          margin-top: 34px;
          padding-top: 28px;
          border-top: 1px solid rgba(148, 163, 184, 0.14);
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 18px;
        }

        .vs-cta-copy {
          font-size: 15px;
          color: rgba(203, 213, 225, 0.9);
        }

        .vs-cta-copy strong {
          color: #f8fafc;
          font-weight: 700;
        }

        .vs-cta-actions {
          display: flex;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
        }

        .vs-btn-vip {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          padding: 13px 24px;
          border-radius: 12px;
          font-size: 14.5px;
          font-weight: 700;
          color: #031220;
          text-decoration: none;
          background: linear-gradient(135deg, #bae6fd 0%, #38bdf8 48%, #0284c7 100%);
          border: 1px solid rgba(224, 242, 254, 0.65);
          box-shadow:
            0 12px 30px -6px rgba(14, 165, 233, 0.6),
            0 1px 0 rgba(255, 255, 255, 0.6) inset;
          transition: transform 0.2s ease, box-shadow 0.2s ease, filter 0.2s ease;
        }

        .vs-btn-vip:hover {
          transform: translateY(-2px);
          box-shadow:
            0 16px 38px -6px rgba(56, 189, 248, 0.8),
            0 1px 0 rgba(255, 255, 255, 0.75) inset;
          filter: brightness(1.05);
        }

        .vs-btn-ghost {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 13px 20px;
          border-radius: 12px;
          font-size: 14px;
          font-weight: 600;
          color: #e2e8f0;
          text-decoration: none;
          background: rgba(15, 23, 42, 0.65);
          border: 1px solid rgba(148, 163, 184, 0.26);
          transition: all 0.2s ease;
        }

        .vs-btn-ghost:hover {
          color: #fff;
          border-color: rgba(125, 211, 252, 0.5);
          background: rgba(30, 41, 59, 0.82);
        }

        @media (max-width: 1024px) {
          .vs-modules-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
          .vs-pipeline-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
          .vs-pipeline-track {
            display: none;
          }
        }

        @media (max-width: 640px) {
          .vs-showcase-wrap {
            padding: 24px 16px 72px;
          }
          .vs-modules-grid,
          .vs-pipeline-grid {
            grid-template-columns: 1fr;
          }
          .vs-pipeline-shell {
            padding: 28px 20px;
          }
          .vs-cta-strip {
            flex-direction: column;
            align-items: stretch;
          }
          .vs-btn-vip,
          .vs-btn-ghost {
            justify-content: center;
          }
        }
      `}</style>

      <div className="vs-backdrop-grid" aria-hidden="true" />

      <div className="vs-container">
        <section aria-labelledby="vs-curious-heading">
          <div className="vs-section-head">
            <div className="vs-kicker">
              <span className="vs-kicker-dot" />
              INTERAKTIV STEM EKOTIZIMI
            </div>
            <h2 id="vs-curious-heading" className="vs-heading">
              Qiziquvchan <span className="vs-heading-accent">aql uchun yaratilgan</span>
            </h2>
            <p className="vs-subtext">
              VIBESTEM&apos;dagi har bir vosita fanni ko‘rish, sinash va chuqur tushunishga yordam beradi.
            </p>
          </div>

          <div className="vs-modules-grid">
            {LAB_MODULES.map((mod) => {
              const Icon = mod.icon;
              const isHovered = hoveredModule === mod.id;
              return (
                <Link
                  key={mod.id}
                  href={mod.href}
                  className="vs-module-card"
                  style={
                    {
                      ['--card-accent' as string]: mod.accent,
                      ['--card-glow' as string]: mod.accentSoft,
                    } as React.CSSProperties
                  }
                  onMouseMove={handleCardMouseMove}
                  onMouseEnter={() => setHoveredModule(mod.id)}
                  onMouseLeave={() => setHoveredModule(null)}
                >
                  <div>
                    <div className="vs-card-top">
                      <span className="vs-icon-badge" style={{ color: mod.accent }}>
                        <Icon size={21} />
                      </span>
                      <span className="vs-code-tag">{mod.code}</span>
                    </div>

                    <div className="vs-schematic-wrap">
                      <ModuleMicroSchematic type={mod.visualType} accent={mod.accent} active={isHovered} />
                      <span className="vs-formula-chip">{mod.formula}</span>
                    </div>

                    <h3 className="vs-card-title">{mod.title}</h3>
                    <p className="vs-card-desc">{mod.subtitle}</p>
                  </div>

                  <div className="vs-card-foot">
                    <span>{mod.metric}</span>
                    <span className="vs-launch-hint">
                      OCHISH <ChevronRight size={14} />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        <div className="vs-divider-beam" aria-hidden="true" />

        <section aria-labelledby="vs-why-heading" ref={pipelineRef}>
          <div className="vs-pipeline-shell">
            <div className="vs-section-head" style={{ marginBottom: 0 }}>
              <div className="vs-kicker">
                <span className="vs-kicker-dot" />
                KASHFIYOT ALGORITMI
              </div>
              <h2 id="vs-why-heading" className="vs-heading">
                Nega <span className="vs-heading-accent">VIBESTEM</span>
              </h2>
              <p className="vs-subtext">
                Biz tushunish amal orqali kelishiga ishonamiz — har bir mavzu to‘rt bosqichli ilmiy tajriba orqali ochiladi.
              </p>
            </div>

            <div className="vs-pipeline-grid">
              <div className="vs-pipeline-track" aria-hidden="true">
                <div
                  className="vs-pipeline-progress"
                  style={{ width: `${((activeStep + 1) / DISCOVERY_STEPS.length) * 100}%` }}
                />
              </div>

              {DISCOVERY_STEPS.map((item, idx) => {
                const StepIcon = item.icon;
                const isActive = activeStep === idx;
                return (
                  <div
                    key={item.step}
                    className={`vs-step-card ${isActive ? 'is-active' : ''}`}
                    onMouseEnter={() => setActiveStep(idx)}
                    onClick={() => setActiveStep(idx)}
                  >
                    <div className="vs-step-top">
                      <span className="vs-step-icon">
                        <StepIcon size={19} />
                      </span>
                      <span className="vs-step-num">
                        {item.step} // {item.tag}
                      </span>
                    </div>

                    <h3 className="vs-step-title">{item.title}</h3>
                    <p className="vs-step-desc">{item.description}</p>
                    <div className="vs-step-eq">{item.equation}</div>
                  </div>
                );
              })}
            </div>

            <div className="vs-cta-strip">
              <p className="vs-cta-copy">
                <strong>Nazariyadan amaliyotga o‘ting.</strong> Brauzeringizning o‘zida ilmiy tajribalarni hoziroq boshlang.
              </p>

              <div className="vs-cta-actions">
                <Link href="/login" className="vs-btn-vip">
                  O&apos;rganishni boshlash <ArrowRight size={17} />
                </Link>
                <Link href="/about" className="vs-btn-ghost">
                  Batafsil ma&apos;lumot
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default StreamlinedShowcase;