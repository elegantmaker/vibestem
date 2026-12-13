'use client';

import { Calculator, Atom, Cog } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { useLanguage } from '@/contexts/LanguageContext';

export function Subjects() {
  const { t } = useLanguage();
  const subjects = [
    {
      icon: Calculator,
      title: t.landing.subjectMath,
      desc: 'Functions, geometry, algebra and calculus - visualized and explored.',
      gradient: 'from-electric/20 via-electric/5 to-transparent',
      iconBg: 'bg-electric/10', iconText: 'text-electric-bright', border: 'border-electric/30'
    },
    {
      icon: Atom,
      title: t.landing.subjectPhysics,
      desc: 'Mechanics, waves, electricity and modern physics - through experiments.',
      gradient: 'from-violet/20 via-violet/5 to-transparent',
      iconBg: 'bg-violet/10', iconText: 'text-violet-bright', border: 'border-violet/30'
    },
    {
      icon: Cog,
      title: t.landing.subjectEngineering,
      desc: 'Design, structures, circuits and systems - built and tested.',
      gradient: 'from-cyan/20 via-cyan/5 to-transparent',
      iconBg: 'bg-cyan/10', iconText: 'text-cyan-bright', border: 'border-cyan/30'
    }
  ];

  return (
    <section id="subjects" className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">{t.landing.subjectsTitle}</h2>
      </div>
      <div className="mt-14 grid gap-6 md:grid-cols-3">
        {subjects.map((s) => (
          <Card key={s.title} glow className="overflow-hidden transition">
            <div className={`absolute inset-0 bg-gradient-to-br ${s.gradient}`} />
            <div className="relative p-8">
              <div className={`inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-ink-900/50 ${s.iconBg} ${s.iconText}`}>
                <s.icon size={26} />
              </div>
              <h3 className="mt-6 font-display text-2xl font-bold text-white">{s.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-white/60">{s.desc}</p>
            </div>
          </Card>
        ))}
      </div>
    </section>
  );
}