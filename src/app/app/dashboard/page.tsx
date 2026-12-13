'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Spinner } from '@/components/ui/Spinner';
import { WelcomeCard } from '@/components/dashboard/WelcomeCard';
import { ContinueLearningCard } from '@/components/dashboard/ContinueLearningCard';
import { SubjectCards } from '@/components/dashboard/SubjectCards';
import { ActivityChart } from '@/components/dashboard/ActivityChart';
import { StatsGrid } from '@/components/dashboard/StatsGrid';
import { AchievementsCard } from '@/components/dashboard/AchievementsCard';
import { NextStepsCard } from '@/components/dashboard/NextStepsCard';
import { createClient } from '@/lib/supabase/client';
import type { Subject, DashboardStats, LearningActivity } from '@/types';

export default function DashboardPage() {
  const { profile, loading } = useAuth();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [stats, setStats] = useState<DashboardStats>({ completedLessons: 0, practiceQuestions: 0, streakDays: 0, totalSeconds: 0 });
  const [weekly, setWeekly] = useState<{ day: string; minutes: number }[]>([]);

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data: subs } = await supabase.from('subjects').select('*').order('slug');
      setSubjects(subs ?? []);

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: activities } = await supabase
        .from('learning_activity')
        .select('activity_type, completed, duration_seconds, occurred_at')
        .eq('student_id', user.id);

      const list: LearningActivity[] = (activities ?? []) as LearningActivity[];
      const completedLessons = list.filter(a => a.activity_type === 'lesson' && a.completed).length;
      const practiceQuestions = list.filter(a => a.activity_type === 'practice').length;
      const totalSeconds = list.reduce((s, a) => s + a.duration_seconds, 0);

      const days = new Set(list.map(a => new Date(a.occurred_at).toISOString().slice(0, 10)));
      let streak = 0;
      const cursor = new Date(); cursor.setHours(0, 0, 0, 0);
      if (!days.has(cursor.toISOString().slice(0, 10))) cursor.setDate(cursor.getDate() - 1);
      while (days.has(cursor.toISOString().slice(0, 10))) { streak++; cursor.setDate(cursor.getDate() - 1); }

      setStats({ completedLessons, practiceQuestions, streakDays: streak, totalSeconds });

      const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
      const since = new Date(); since.setDate(since.getDate() - 6); since.setHours(0, 0, 0, 0);
      const { data: weekData } = await supabase
        .from('learning_activity')
        .select('duration_seconds, occurred_at')
        .eq('student_id', user.id)
        .gte('occurred_at', since.toISOString());

      const byDay = new Map<string, number>();
      ((weekData ?? []) as LearningActivity[]).forEach((a) => {
        const d = new Date(a.occurred_at);
        const idx = (d.getDay() + 6) % 7;
        const key = labels[idx];
        byDay.set(key, (byDay.get(key) ?? 0) + a.duration_seconds);
      });
      setWeekly(labels.map(d => ({ day: d, minutes: Math.round((byDay.get(d) ?? 0) / 60) })));
    }
    load();
  }, []);

  if (loading) return <div className="flex h-96 items-center justify-center"><Spinner className="h-8 w-8" /></div>;

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <WelcomeCard profile={profile} />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2"><ContinueLearningCard /></div>
        <div><StatsGrid stats={stats} /></div>
      </div>
      <SubjectCards subjects={subjects} />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2"><ActivityChart data={weekly} /></div>
        <div><AchievementsCard /></div>
      </div>
      <NextStepsCard />
    </div>
  );
}