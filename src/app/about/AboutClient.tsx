'use client';
import { useLanguage } from '@/contexts/LanguageContext';

export function AboutClient() {
  const { t } = useLanguage();
  return (
    <section className="mx-auto max-w-3xl px-4 py-20 sm:px-6 lg:px-8">
      <h1 className="font-display text-4xl font-bold text-white">{t.about.title}</h1>
      <div className="mt-8 space-y-5 text-white/70 leading-relaxed">
        <p>{t.about.p1}</p><p>{t.about.p2}</p><p>{t.about.p3}</p>
      </div>
    </section>
  );
}