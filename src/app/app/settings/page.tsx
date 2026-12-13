'use client';

import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { LanguageSelector } from '@/components/landing/LanguageSelector';
import { LogOut, Trash2, Mail } from 'lucide-react';

export default function SettingsPage() {
  const { t } = useLanguage();
  const router = useRouter();

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/');
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="font-display text-3xl font-bold text-white">{t.settings.title}</h1>
      <Card className="p-6">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-semibold text-white">{t.settings.languageTitle}</h3>
          <LanguageSelector />
        </div>
      </Card>
      <Card className="p-6">
        <h3 className="font-display text-lg font-semibold text-white">{t.settings.themeTitle}</h3>
        <p className="mt-1 text-sm text-white/60">{t.settings.themeDesc}</p>
      </Card>
      <Card className="p-6">
        <h3 className="font-display text-lg font-semibold text-white">{t.settings.accountTitle}</h3>
        <p className="mt-1 text-sm text-white/60">{t.settings.signOutDesc}</p>
        <div className="mt-4">
          <Button variant="outline" onClick={handleSignOut} icon={<LogOut size={16} />}>{t.common.signOut}</Button>
        </div>
      </Card>
      <Card className="p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-500/10 text-red-400"><Trash2 size={18} /></div>
          <div className="flex-1">
            <h3 className="font-display text-lg font-semibold text-white">{t.settings.deleteTitle}</h3>
            <p className="mt-1 text-sm text-white/60">{t.settings.deleteDesc}</p>
            <a href={`mailto:hello@vibestem.org?subject=Account%20deletion%20request`}
              className="mt-3 inline-flex items-center gap-2 text-sm text-electric-bright hover:underline">
              <Mail size={14} />{t.settings.contactSupport}
            </a>
          </div>
        </div>
      </Card>
    </div>
  );
}