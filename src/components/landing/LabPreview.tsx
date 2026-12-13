'use client';

import { Beaker, Sparkles } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { useLanguage } from '@/contexts/LanguageContext';

export function LabPreview() {
  const { t } = useLanguage();
  const items = [t.landing.labItem1, t.landing.labItem2, t.landing.labItem3, t.landing.labItem4];

  return (
    <section className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <Card className="overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-electric/10 via-violet/5 to-transparent" />
        <div className="relative grid gap-10 p-8 sm:p-12 lg:grid-cols-2 lg:p-16">
          <div>
            <Badge><Sparkles size={13} className="text-cyan-bright" />{t.common.comingSoon}</Badge>
            <h2 className="mt-5 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">{t.landing.labTitle}</h2>
            <p className="mt-4 text-white/60">{t.landing.labSubtitle}</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {items.map((label, i) => (
              <div key={i} className="group relative flex flex-col justify-between rounded-2xl border border-white/5 bg-ink-900/60 p-4 transition hover:border-electric/30">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-electric/10 text-electric-bright">
                  <Beaker size={18} />
                </div>
                <p className="mt-3 text-sm font-medium text-white/80">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </Card>
    </section>
  );
}