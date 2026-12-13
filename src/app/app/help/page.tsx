'use client';

import { LifeBuoy, Mail } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { useLanguage } from '@/contexts/LanguageContext';

export default function HelpPage() {
  const { t } = useLanguage();
  return (
    <div className="mx-auto max-w-2xl">
      <Card className="p-8">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-electric/10 text-electric-bright"><LifeBuoy size={26} /></div>
        <h1 className="mt-6 font-display text-3xl font-bold text-white">{t.help.title}</h1>
        <p className="mt-4 text-white/70">{t.help.p1}</p>
        <p className="mt-2 text-white/70">{t.help.p2}</p>
        <a href={`mailto:${t.contact.email}`}
          className="mt-6 inline-flex items-center gap-3 rounded-xl border border-electric/30 bg-electric/10 px-5 py-3 text-electric-bright hover:bg-electric/20 transition">
          <Mail size={18} />{t.contact.email}
        </a>
      </Card>
    </div>
  );
}