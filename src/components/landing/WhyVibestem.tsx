'use client';

import { Eye, FlaskConical, Lightbulb, Brain } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

export function WhyVibestem() {
  const { t } = useLanguage();
  const items = [
    { icon: Eye, title: t.landing.why1Title, desc: t.landing.why1Desc, color: 'electric' },
    { icon: FlaskConical, title: t.landing.why2Title, desc: t.landing.why2Desc, color: 'violet' },
    { icon: Lightbulb, title: t.landing.why3Title, desc: t.landing.why3Desc, color: 'cyan' },
    { icon: Brain, title: t.landing.why4Title, desc: t.landing.why4Desc, color: 'electric' }
  ];

  const colorClass: Record<string, { bg: string; text: string }> = {
    electric: { bg: 'bg-electric/10', text: 'text-electric-bright' },
    violet: { bg: 'bg-violet/10', text: 'text-violet-bright' },
    cyan: { bg: 'bg-cyan/10', text: 'text-cyan-bright' }
  };

  return (
    <section className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">{t.landing.whyTitle}</h2>
        <p className="mt-4 text-white/60">{t.landing.whySubtitle}</p>
      </div>
      <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item) => {
          const c = colorClass[item.color];
          return (
            <div key={item.title} className="relative rounded-2xl border border-white/5 bg-ink-800/40 p-6">
              <div className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ${c.bg} ${c.text}`}>
                <item.icon size={22} />
              </div>
              <h3 className="mt-4 font-display text-lg font-semibold text-white">{item.title}</h3>
              <p className="mt-2 text-sm text-white/60">{item.desc}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}