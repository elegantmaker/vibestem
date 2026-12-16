'use client';

import { Cpu, Check, Play, Lock } from 'lucide-react';
import type { DimensionProps } from '../types';

const STATUS_LABEL: Record<'complete' | 'active' | 'locked', string> = {
  complete: 'COMPLETED',
  active: 'IN PROGRESS',
  locked: 'LOCKED'
};

const r2 = (n: number) => Math.round(n * 100) / 100;

export function EngineeringDimension({
  modules,
  selectedIndex,
  onSelectIndex,
  onHoverIdx,
  query = ''
}: DimensionProps) {
  const nodePositions = modules.map((_, i) => {
    const cols = 5;
    const row = Math.floor(i / cols);
    const col = i % cols;
    return { x: 12 + col * 19, y: 18 + row * 31 };
  });

  const pathPoints = nodePositions.map(p => `${p.x},${p.y}`).join(' ');

  const q = query.trim().toLowerCase();
  const filtered = modules
    .map((m, i) => ({ ...m, index: i }))
    .filter(m => !q || `${m.title} ${m.desc} ${m.concept}`.toLowerCase().includes(q));

  return (
    <section className="vl-map-panel" aria-label="Engineering progression map">
      <div className="vl-map-stage">
        <svg className="vl-map-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {Array.from({ length: 4 }).map((_, row) => (
            <line key={`r${row}`} x1="9" y1={18 + row * 22} x2="91" y2={18 + row * 22} className="branch" />
          ))}
          {Array.from({ length: 5 }).map((_, col) => (
            <line key={`c${col}`} x1={12 + col * 19} y1="12" x2={12 + col * 19} y2="90" className="branch" />
          ))}
          <polyline points={pathPoints} className="main-path" />
        </svg>

        <div className="vl-map-center">
          <div className="vl-center-inner">
            <Cpu size={27} />
            <span>SYSTEMS<br />LABORATORY</span>
          </div>
        </div>

        {filtered.map(m => {
          const p = nodePositions[m.index];
          return (
            <button
              key={m.id}
              type="button"
              aria-label={`${m.title}, ${STATUS_LABEL[m.status]}`}
              aria-pressed={selectedIndex === m.index}
              className={`vl-map-node ${m.status} ${selectedIndex === m.index ? 'selected' : ''}`}
              style={{ left: `${r2(p.x)}%`, top: `${r2(p.y)}%` }}
              onMouseEnter={() => onHoverIdx(m.index)}
              onMouseLeave={() => onHoverIdx(null)}
              onFocus={() => onHoverIdx(m.index)}
              onBlur={() => onHoverIdx(null)}
              onClick={() => onSelectIndex(m.index)}
            >
              <span className="vl-node-core">
                {m.status === 'complete' ? <Check size={17} /> :
                 m.status === 'active' ? <Play size={16} /> :
                 <Lock size={14} />}
              </span>
              <span className="vl-node-label">{m.title}</span>
            </button>
          );
        })}

        {filtered.length === 0 && <div className="vl-map-empty">No matching modules. Try another search.</div>}

        <div className="vl-map-legend">
          <span className="vl-legend-item"><i className="vl-legend-dot done" /> MASTERED</span>
          <span className="vl-legend-item"><i className="vl-legend-dot now" /> IN PROGRESS</span>
          <span className="vl-legend-item"><i className="vl-legend-dot" /> UPCOMING</span>
        </div>
      </div>
    </section>
  );
}