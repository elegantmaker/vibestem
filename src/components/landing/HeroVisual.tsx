'use client';

import { Atom, Calculator, Cpu } from 'lucide-react';

export function HeroVisual() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-lg">
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="h-80 w-80 rounded-full border border-electric/20 animate-pulse-slow" />
        <div className="absolute h-64 w-64 rounded-full border border-violet/20" />
        <div className="absolute h-48 w-48 rounded-full border border-cyan/20" />
      </div>
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="relative">
          <div className="absolute -inset-8 rounded-full bg-electric/20 blur-3xl" />
          <div className="absolute -inset-4 rounded-full bg-violet/15 blur-2xl" />
          <div className="relative flex h-28 w-28 items-center justify-center rounded-full bg-gradient-to-br from-electric to-violet shadow-2xl shadow-electric/40">
            <Atom className="text-white" size={52} strokeWidth={1.8} />
          </div>
        </div>
      </div>
      <div className="absolute left-4 top-12 animate-float"><Node icon={<Calculator size={20} />} color="electric" /></div>
      <div className="absolute right-8 top-24 animate-float" style={{ animationDelay: '1.5s' }}><Node icon={<Cpu size={20} />} color="violet" /></div>
      <div className="absolute bottom-16 left-16 animate-float" style={{ animationDelay: '3s' }}><Node icon={<Atom size={20} />} color="cyan" /></div>
      <div className="absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2">
        <div className="absolute left-0 top-1/2 h-2 w-2 -translate-y-1/2 rounded-full bg-electric-bright shadow-lg shadow-electric/60" />
        <div className="absolute right-0 top-1/2 h-2 w-2 -translate-y-1/2 rounded-full bg-violet-bright shadow-lg shadow-violet/60" />
        <div className="absolute left-1/2 top-0 h-2 w-2 -translate-x-1/2 rounded-full bg-cyan-bright shadow-lg shadow-cyan/60" />
      </div>
    </div>
  );
}

function Node({ icon, color }: { icon: React.ReactNode; color: 'electric' | 'violet' | 'cyan' }) {
  const colors = {
    electric: 'from-electric/30 to-electric-deep/30 border-electric/30 shadow-electric/30',
    violet: 'from-violet/30 to-violet-deep/30 border-violet/30 shadow-violet/30',
    cyan: 'from-cyan/30 to-ink-700 border-cyan/30 shadow-cyan/30'
  };
  return (
    <div className={`flex h-14 w-14 items-center justify-center rounded-2xl border bg-gradient-to-br backdrop-blur-sm shadow-xl ${colors[color]}`}>
      <div className="text-white">{icon}</div>
    </div>
  );
}