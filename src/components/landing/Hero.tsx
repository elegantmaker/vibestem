'use client';

import Link from 'next/link';
import { ArrowRight, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useLanguage } from '@/contexts/LanguageContext';
import { HeroVisual } from './HeroVisual';

export function Hero() {
  const { t } = useLanguage();
  return (
    <section className="relative mx-auto max-w-7xl px-4 pt-16 pb-24 sm:px-6 sm:pt-24 sm:pb-32 lg:px-8">
      <div className="grid items-center gap-12 lg:grid-cols-2">
        <div>
          <Badge><Sparkles size={13} className="text-cyan-bright" />{t.common.tagline}</Badge>
          <h1 className="mt-6 font-display text-4xl font-bold leading-[1.1] tracking-tight text-white sm:text-5xl lg:text-6xl">
            {t.landing.heroTitle}
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/60">{t.landing.heroSubtitle}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/login"><Button size="lg" icon={<ArrowRight size={18} />}>{t.common.startExploring}</Button></Link>
            <Link href="#features"><Button variant="outline" size="lg">{t.common.discover}</Button></Link>
          </div>
        </div>
        <HeroVisual />
      </div>
    </section>
  );
}