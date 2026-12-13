'use client';

import { BookOpen, Target, Flame, Clock } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { useLanguage } from '@/contexts/LanguageContext';

function formatDuration(seconds: number) {
  if (seconds < 60) return `${seconds}s`;
  const m = Math.floor(seconds / 60);
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  return `${h}h ${m % 60}m`;
}

export function StatsGrid({ stats }: { stats: { completedLessons: number; practiceQuestions: number; streakDays: number; totalSeconds: number } }) {
  const { t } = useLanguage();
  const items = [
    { icon: BookOpen, label: t.dashboard.statsLessons, value: stats.completedLessons, color: 'electric' },
    { icon: Target, label: t.dashboard.statsPractice, value: stats.practiceQuestions, color: 'violet' },
    { icon: Flame, label: t.dashboard.statsStreak, value: stats.streakDays, color: 'cyan' },
    { icon: Clock, label: t.dashboard.statsTime, value: formatDuration(stats.totalSeconds), color: 'electric' }
  ];

  const colorClass: Record<string, { bg: string; text: string }> = {
    electric: { bg: 'bg-electric/10', text: 'text-electric-bright' },
    violet: { bg: 'bg-violet/10', text: 'text-violet-bright' },
    cyan: { bg: 'bg-cyan/10', text: 'text-cyan-bright' }
  };

  return (
    <Card className="p-6">
      <div className="grid grid-cols-2 gap-4">
        {items.map((item) => {
          const c = colorClass[item.color];
          return (
            <div key={item.label} className="rounded-xl border border-white/5 bg-ink-900/40 p-4">
              <div className={`inline-flex h-9 w-9 items-center justify-center rounded-lg ${c.bg} ${c.text}`}>
                <item.icon size={16} />
              </div>
              <div className="mt-3 font-display text-2xl font-bold text-white">{item.value}</div>
              <div className="mt-0.5 text-xs text-white/50">{item.label}</div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}