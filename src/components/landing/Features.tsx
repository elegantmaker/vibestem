'use client';

import { FlaskConical, Shapes, Waves, Cog, Brain, Gamepad2 } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { useLanguage } from '@/contexts/LanguageContext';

export function Features() {
  const { t } = useLanguage();
  const items = [
    { icon: FlaskConical, title: t.landing.featureLabs, color: 'electric' },
    { icon: Shapes, title: t.landing.featureMath, color: 'violet' },
    { icon: Waves, title: t.landing.featurePhysics, color: 'cyan' },
    { icon: Cog, title: t.landing.featureEngineering, color: 'electric' },
    { icon: Brain, title: t.landing.featurePractice, color: 'violet' },
    { icon: Gamepad2, title: t.landing.featureGames, color: 'cyan' }
  ];

  const colorClass: Record<string, { bg: string; text: string }> = {
    electric: { bg: 'bg-electric/10', text: 'text-electric-bright' },
    violet: { bg: 'bg-violet/10', text: 'text-violet-bright' },
    cyan: { bg: 'bg-cyan/10', text: 'text-cyan-bright' }
  };

  return (
    <section id="features" className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">{t.landing.featuresTitle}</h2>
        <p className="mt-4 text-white/60">{t.landing.featuresSubtitle}</p>
      </div>
      <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => {
          const c = colorClass[item.color];
          return (
            <Card key={item.title} className="p-6 hover:border-white/10 transition">
              <div className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ${c.bg} ${c.text}`}>
                <item.icon size={22} />
              </div>
              <h3 className="mt-4 font-display text-lg font-semibold text-white">{item.title}</h3>
            </Card>
          );
        })}
      </div>
    </section>
  );
}