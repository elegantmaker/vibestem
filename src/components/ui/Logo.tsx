import { Atom } from 'lucide-react';

export function Logo({ size = 32 }: { size?: number }) {
  return (
    <div className="flex items-center gap-2.5">
      <div
        className="relative flex items-center justify-center rounded-xl bg-gradient-to-br from-electric to-violet shadow-lg shadow-electric/20"
        style={{ width: size, height: size }}
      >
        <Atom className="text-white" size={size * 0.6} strokeWidth={2.2} />
        <div className="absolute inset-0 rounded-xl ring-1 ring-white/10" />
      </div>
      <div className="flex flex-col leading-none">
        <span className="font-display text-lg font-bold tracking-tight text-white">VIBESTEM</span>
        <span className="text-[10px] uppercase tracking-[0.18em] text-white/40">Explore · Engineer</span>
      </div>
    </div>
  );
}