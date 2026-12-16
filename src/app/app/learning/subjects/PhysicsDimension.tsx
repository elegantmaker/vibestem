'use client';

import { Atom, Check, Play, Lock } from 'lucide-react';
import type { DimensionProps } from '../types';

const STATUS_LABEL: Record<'complete' | 'active' | 'locked', string> = {
  complete: 'COMPLETED',
  active: 'IN PROGRESS',
  locked: 'LOCKED'
};

const r2 = (n: number) => Math.round(n * 100) / 100;

export function PhysicsDimension({
  modules,
  selectedIndex,
  onSelectIndex,
  onHoverIdx,
  query = ''
}: DimensionProps) {
  const count = modules.length;

  const nodePositions = modules.map((_, i) => {
    const angle = (i / Math.max(1, count)) * Math.PI * 2 - Math.PI / 2;
    return { x: 50 + 40 * Math.cos(angle), y: 50 + 39 * Math.sin(angle) };
  });

  const q = query.trim().toLowerCase();
  const filtered = modules
    .map((m, i) => ({ ...m, index: i }))
    .filter(m => !q || `${m.title} ${m.desc} ${m.concept}`.toLowerCase().includes(q));

  return (
    <section className="vl-map-panel" aria-label="Physics progression map">
      <div className="vl-map-stage">
        <svg className="vl-map-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <ellipse cx="50" cy="50" rx="39" ry="38" className="halo-path" />
          <ellipse cx="50" cy="50" rx="39" ry="38" className="main-path" />
          <ellipse cx="50" cy="50" rx="30" ry="29" className="branch" />
          <ellipse cx="50" cy="50" rx="20" ry="19" className="branch" />
          {nodePositions.map((p, i) => (
            <line key={i} x1="50" y1="50" x2={r2(p.x)} y2={r2(p.y)} className="branch" />
          ))}
        </svg>

        <div className="vl-map-center">
          <div className="vl-center-inner">
            <Atom size={31} />
            <span>PHYSICAL<br />UNIVERSE</span>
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