import type { HTMLAttributes, ReactNode } from 'react';

interface Props extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  glow?: boolean;
}

export function Card({ children, className = '', glow, ...rest }: Props) {
  return (
    <div
      className={`relative rounded-2xl border border-white/5 bg-ink-800/60 backdrop-blur-sm ${glow ? 'shadow-xl shadow-electric/5' : ''} ${className}`}
      {...rest}
    >
      <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/[0.03] to-transparent pointer-events-none" />
      <div className="relative">{children}</div>
    </div>
  );
}