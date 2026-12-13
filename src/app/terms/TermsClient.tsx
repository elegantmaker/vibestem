'use client';
import { useLanguage } from '@/contexts/LanguageContext';
export function TermsClient() {
  const { t } = useLanguage();
  return (
    <section className="mx-auto max-w-3xl px-4 py-20 sm:px-6 lg:px-8">
      <h1 className="font-display text-4xl font-bold text-white">{t.terms.title}</h1>
      <div className="mt-8 space-y-5 text-white/70 leading-relaxed">
        <p>{t.terms.p1}</p><p>{t.terms.p2}</p>
      </div>
    </section>
  );
}