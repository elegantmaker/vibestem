'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Search, Sigma, Atom, Cpu, Play, Lock, ArrowUpRight,
  Sparkles, X, ChevronRight, RotateCcw, GraduationCap
} from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import type { ServerModule, ServerModulesBySubject, SubjectKey } from '@/lib/learning/fetchModules.server';
import type { MathProgressMap, ModuleStatus as MathStatus } from '@/lib/learning/fetchMathProgress';
import { GalaxyBackground } from './GalaxyBackground';
import { MathDimension } from './subjects/MathDimension';
import { PhysicsDimension } from './subjects/PhysicsDimension';
import { EngineeringDimension } from './subjects/EngineeringDimension';
import type { Status, UI } from './types';

const SUBJECTS: Record<SubjectKey, {
  label: string;
  Icon: typeof Atom;
  accent: string;
  rgb: string;
}> = {
  mathematics: {
    label: 'Mathematics', Icon: Sigma, accent: '#67f4e2', rgb: '103,244,226'
  },
  physics: {
    label: 'Physics', Icon: Atom, accent: '#b69aff', rgb: '182,154,255'
  },
  engineering: {
    label: 'Engineering', Icon: Cpu, accent: '#ffc978', rgb: '255,201,120'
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
          {subject === 'mathematics' && (
            <MathDimension
              modules={modules}
              selectedIndex={selected}
              hoverIdx={hoverIdx}
              onSelectIndex={selectModule}
              onHoverIdx={setHoverIdx}
            />
          )}
          {subject === 'physics' && (
            <PhysicsDimension
              modules={modules}
              selectedIndex={selected}
              hoverIdx={hoverIdx}
              onSelectIndex={selectModule}
              onHoverIdx={setHoverIdx}
              query={query}
            />
          )}
          {subject === 'engineering' && (
            <EngineeringDimension
              modules={modules}
              selectedIndex={selected}
              hoverIdx={hoverIdx}
              onSelectIndex={selectModule}
              onHoverIdx={setHoverIdx}
              query={query}
            />
          )}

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
                ) : subject === 'engineering' ? (
                  <>
                    <path d="M55 108 L160 24 L265 108 Z M55 108 L265 108 M160 24 L160 108 M105 66 L215 66" className="vl-art-orbit" />
                    <circle cx="55" cy="108" r="5" fill="var(--subject-accent)" /><circle cx="160" cy="24" r="5" fill="var(--subject-accent)" /><circle cx="265" cy="108" r="5" fill="var(--subject-accent)" />
                  </>
                ) : (
                  <>
                    <path d="M18 105 C62 105 60 25 108 25 S150 116 190 80 S245 22 300 36" className="vl-art-orbit" strokeDasharray="4 5" />
                    <path d="M18 118 L300 118 M40 14 L40 126 M100 14 L100 126 M160 14 L160 126 M220 14 L220 126 M280 14 L280 126" stroke="rgba(255,255,255,.08)" fill="none" />
                    <circle cx="108" cy="25" r="5" fill="var(--subject-accent)" />
                    <circle cx="190" cy="80" r="4" fill="var(--subject-accent)" />
                    <circle cx="260" cy="29" r="3" fill="var(--subject-accent)" />
                  </>
                )}
              </svg>
            </div>

            <div className="vl-stat-grid">
              <div className="vl-stat">
                <div className="vl-stat-label">Lessons</div>
                <div className="vl-stat-value">{sidebarModule.lessons}</div>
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
              onClick={openPreview}
              disabled={sidebarModule.status === 'locked'}
            >
              {sidebarModule.status === 'complete' ? <RotateCcw size={15} /> :
               sidebarModule.status === 'active' ? <Play size={15} /> :
               <Lock size={15} />}
              {sidebarModule.status === 'complete' ? 'REVISIT MODULE' :
               sidebarModule.status === 'active' ? 'CONTINUE LEARNING' :
               'PATHWAY LOCKED'}
              {sidebarModule.status !== 'locked' && <ArrowUpRight size={15} />}
            </button>

            {sidebarModule.status === 'locked' && (
              <button
                type="button"
                className="vl-secondary"
                onClick={() => selectModule(Math.max(0, nextIndex))}
              >
                Return to your active module <ChevronRight size={12} />
              </button>
            )}
          </aside>
        </div>
      </div>

      {previewOpen && subject !== 'mathematics' && (
        <div
          className="vl-modal-backdrop"
          role="presentation"
          onMouseDown={e => { if (e.target === e.currentTarget) setPreviewOpen(false); }}
        >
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