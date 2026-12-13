'use client';
import { BookOpen, Sparkles } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { useLanguage } from '@/contexts/LanguageContext';

export default function LearningPage() {
  const { t } = useLanguage();
  return (
    <div className="mx-auto max-w-3xl">
      <Card className="p-8 text-center">
        <Badge><Sparkles size={13} className="text-cyan-bright" />{t.common.comingSoon}</Badge>
        <div className="mx-auto mt-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-electric/10 text-electric-bright"><BookOpen size={28} /></div>
        <h1 className="mt-6 font-display text-3xl font-bold text-white">{t.learning.title}</h1>
        <p className="mt-2 text-lg text-white/60">{t.learning.subtitle}</p>
        <p className="mt-4 text-white/60">{t.learning.body}</p>
      </Card>
    </div>
  );
}