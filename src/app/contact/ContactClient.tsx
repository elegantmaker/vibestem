'use client';
import { Mail } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { useLanguage } from '@/contexts/LanguageContext';

export function ContactClient() {
  const { t } = useLanguage();
  return (
    <section className="mx-auto max-w-3xl px-4 py-20 sm:px-6 lg:px-8">
      <h1 className="font-display text-4xl font-bold text-white">{t.contact.title}</h1>
      <p className="mt-6 text-white/70">{t.contact.p1}</p>
      <Card className="mt-8 p-6">
        <a href={`mailto:${t.contact.email}`} className="flex items-center gap-4 text-white hover:text-electric-bright transition">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-electric/10 text-electric-bright"><Mail size={22} /></div>
          <div>
            <div className="text-xs uppercase tracking-wider text-white/40">Email</div>
            <div className="font-medium">{t.contact.email}</div>
          </div>
        </a>
      </Card>
    </section>
  );
}