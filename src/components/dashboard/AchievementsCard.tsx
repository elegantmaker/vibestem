'use client';

import { Trophy } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { useLanguage } from '@/contexts/LanguageContext';

export function AchievementsCard() {
  const { t } = useLanguage();
  return (
    <Card className="p-6">
      <div className="flex items-center gap-2">
        <Trophy size={18} className="text-cyan-bright" />
        <h3 className="font-display text-lg font-semibold text-white">{t.dashboard.achievementsTitle}</h3>
      </div>
      <div className="mt-5 flex flex-col items-center justify-center rounded-xl border border-dashed border-white/10 bg-ink-900/40 py-8 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/5">
          <Trophy size={20} className="text-white/40" />
        </div>
        <p className="mt-3 max-w-xs text-sm text-white/50">{t.dashboard.achievementsEmpty}</p>
      </div>
    </Card>
  );
}