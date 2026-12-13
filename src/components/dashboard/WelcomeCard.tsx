'use client';

import { Calendar } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { useLanguage } from '@/contexts/LanguageContext';
import type { Profile } from '@/types';

export function WelcomeCard({ profile }: { profile: Profile | null }) {
  const { t, language } = useLanguage();
  const firstName = profile?.display_name?.split(' ')[0] ?? '';
  const locale = language === 'ru' ? 'ru-RU' : language === 'uz' ? 'uz-UZ' : 'en-US';
  const today = new Date().toLocaleDateString(locale, { weekday: 'long', month: 'long', day: 'numeric' });

  return (
    <Card className="overflow-hidden p-6 sm:p-8">
      <div className="absolute inset-0 bg-gradient-to-br from-electric/10 via-transparent to-violet/10" />
      <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          {profile?.avatar_url ? (
            <img src={profile.avatar_url} alt="" className="h-16 w-16 rounded-2xl ring-2 ring-electric/30" />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-electric to-violet text-xl font-bold text-white ring-2 ring-electric/30">
              {firstName.charAt(0).toUpperCase() || '?'}
            </div>
          )}
          <div>
            <p className="text-sm text-white/50">{profile ? t.dashboard.welcome : t.dashboard.welcomeNew}</p>
            <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">{profile?.display_name || 'Student'}</h1>
          </div>
        </div>
        <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5">
          <Calendar size={16} className="text-electric-bright" />
          <div>
            <div className="text-[10px] uppercase tracking-wider text-white/40">{t.dashboard.date}</div>
            <div className="text-sm font-medium text-white">{today}</div>
          </div>
        </div>
      </div>
    </Card>
  );
}