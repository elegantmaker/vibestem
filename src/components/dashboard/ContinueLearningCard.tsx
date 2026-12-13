'use client';

import { BookOpen, ArrowRight } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import Link from 'next/link';
import { useLanguage } from '@/contexts/LanguageContext';

export function ContinueLearningCard() {
  const { t } = useLanguage();
  return (
    <Card className="p-6">
      <div className="flex items-start justify-between">
        <h3 className="font-display text-lg font-semibold text-white">{t.dashboard.continueTitle}</h3>
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-electric/10 text-electric-bright">
          <BookOpen size={18} />
        </div>
      </div>
      <div className="mt-5 flex flex-col items-center justify-center rounded-xl border border-dashed border-white/10 bg-ink-900/40 py-10 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/5">
          <BookOpen size={20} className="text-white/40" />
        </div>
        <p className="mt-3 max-w-sm text-sm text-white/60">{t.dashboard.continueEmpty}</p>
        <Link href="/app/learning" className="mt-4">
          <Button variant="outline" size="sm" icon={<ArrowRight size={14} />}>{t.common.learnMore}</Button>
        </Link>
      </div>
    </Card>
  );
}