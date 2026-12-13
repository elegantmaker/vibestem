'use client';

import { Calculator, Atom, Cog } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import Link from 'next/link';
import { useLanguage } from '@/contexts/LanguageContext';
import type { Subject } from '@/types';

const iconMap: Record<string, any> = { calculator: Calculator, atom: Atom, cog: Cog };

const colorMap: Record<string, { bg: string; text: string; border: string }> = {
  electric: { bg: 'bg-electric/10', text: 'text-electric-bright', border: 'border-electric/20' },
  violet: { bg: 'bg-violet/10', text: 'text-violet-bright', border: 'border-violet/20' },
  cyan: { bg: 'bg-cyan/10', text: 'text-cyan-bright', border: 'border-cyan/20' }
};

export function SubjectCards({ subjects }: { subjects: Subject[] }) {
  const { t, language } = useLanguage();

  const getName = (s: Subject) => {
    if (language === 'uz') return s.name_uz;
    if (language === 'ru') return s.name_ru;
    return s.name_en;
  };

  const fallback: Subject[] = [
    { id: '1', slug: 'mathematics', name_en: t.landing.subjectMath, name_uz: t.landing.subjectMath, name_ru: t.landing.subjectMath, icon: 'calculator', color: 'electric' },
    { id: '2', slug: 'physics', name_en: t.landing.subjectPhysics, name_uz: t.landing.subjectPhysics, name_ru: t.landing.subjectPhysics, icon: 'atom', color: 'violet' },
    { id: '3', slug: 'engineering', name_en: t.landing.subjectEngineering, name_uz: t.landing.subjectEngineering, name_ru: t.landing.subjectEngineering, icon: 'cog', color: 'cyan' }
  ];

  const list = subjects.length ? subjects : fallback;

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {list.map((s) => {
        const Icon = iconMap[s.icon] || Calculator;
        const colors = colorMap[s.color] || colorMap.electric;
        return (
          <Link key={s.slug} href="/app/learning">
            <Card className="p-5 transition">
              <div className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ${colors.bg} ${colors.text}`}>
                <Icon size={20} />
              </div>
              <h3 className="mt-4 font-display text-lg font-semibold text-white">{getName(s)}</h3>
              <p className="mt-1 text-xs text-white/50">{t.common.comingSoon}</p>
            </Card>
          </Link>
        );
      })}
    </div>
  );
}