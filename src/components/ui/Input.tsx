import { type InputHTMLAttributes, forwardRef } from 'react';

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  function Input({ className = '', ...rest }, ref) {
    return (
      <input
        ref={ref}
        className={`h-11 w-full rounded-xl border border-white/10 bg-ink-900/60 px-4 text-sm text-white placeholder:text-white/30 outline-none transition focus:border-electric/50 focus:ring-2 focus:ring-electric/20 ${className}`}
        {...rest}
      />
    );
  }
);