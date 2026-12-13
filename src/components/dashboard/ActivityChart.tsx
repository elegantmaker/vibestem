'use client';

import { Card } from '@/components/ui/Card';
import { useLanguage } from '@/contexts/LanguageContext';

export function ActivityChart({ data }: { data: { day: string; minutes: number }[] }) {
  const { t } = useLanguage();
  const max = Math.max(1, ...data.map((d) => d.minutes));
  const hasActivity = data.some((d) => d.minutes > 0);

  return (
    <Card className="p-6">
      <h3 className="font-display text-lg font-semibold text-white">{t.dashboard.activityTitle}</h3>
      {!hasActivity ? (
        <div className="mt-6 flex h-48 flex-col items-center justify-center rounded-xl border border-dashed border-white/10 bg-ink-900/40 text-center">
          <p className="max-w-xs text-sm text-white/50">{t.dashboard.activityEmpty}</p>
        </div>
      ) : (
        <div className="mt-6 flex h-48 items-end justify-between gap-2">
          {data.map((d) => {
            const height = (d.minutes / max) * 100;
            return (
              <div key={d.day} className="flex flex-1 flex-col items-center gap-2">
                <div className="relative flex w-full flex-1 items-end">
                  <div className="w-full rounded-t-lg bg-gradient-to-t from-electric to-electric-bright transition-all"
                    style={{ height: `${Math.max(height, 4)}%` }} title={`${d.minutes}m`} />
                </div>
                <span className="text-xs text-white/50">{d.day}</span>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}