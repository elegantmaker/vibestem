'use client';

import { ArrowRight, Sparkles } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import Link from 'next/link';
import { useLanguage } from '@/contexts/LanguageContext';

export function NextStepsCard() {
  const { t } = useLanguage();
  const steps = [
    { label: t.dashboard.next1, href: '/app/learning' },
    { label: t.dashboard.next2, href: '/app/practice' },
    { label: t.dashboard.next3, href: '/app/profile' }
  ];
  return (
    <Card className="p-6">
      <div className="flex items-center gap-2">
        <Sparkles size={18} className="text-violet-bright" />
        <h3 className="font-display text-lg font-semibold text-white">{t.dashboard.nextTitle}</h3>
      </div>
      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        {steps.map((s, i) => (
          <Link key={s.href} href={s.href}
            className="group flex items-center justify-between rounded-xl border border-white/5 bg-ink-900/40 p-4 transition hover:border-electric/30">
            <div className="flex items-center gap-3">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-electric/10 text-xs font-bold text-electric-bright">{i + 1}</div>
              <span className="text-sm text-white/80">{s.label}</span>
            </div>
            <ArrowRight size={16} className="text-white/30 transition group-hover:translate-x-0.5 group-hover:text-electric-bright" />
          </Link>
        ))}
      </div>
    </Card>
  );
}