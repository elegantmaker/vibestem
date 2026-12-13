'use client';

import { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Spinner } from '@/components/ui/Spinner';
import { useProfile } from '@/hooks/useProfile';
import { useLanguage } from '@/contexts/LanguageContext';
import { languageMeta } from '@/i18n';

export default function ProfilePage() {
  const { profile, loading, update } = useProfile();
  const { t } = useLanguage();
  const [name, setName] = useState('');
  const [lang, setLang] = useState<'en' | 'uz' | 'ru'>('en');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    if (profile && !initialized) {
      setName(profile.display_name || '');
      setLang(profile.preferred_language);
      setInitialized(true);
    }
  }, [profile, initialized]);

  if (loading) return <div className="flex h-96 items-center justify-center"><Spinner className="h-8 w-8" /></div>;

  async function handleSave() {
    setSaving(true);
    try {
      await update({ display_name: name.trim() || null, preferred_language: lang });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (e) {
      console.error(e);
    }
    setSaving(false);
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="font-display text-3xl font-bold text-white">{t.profile.title}</h1>
      <Card className="p-6">
        <div className="flex items-center gap-4">
          {profile?.avatar_url ? (
            <img src={profile.avatar_url} alt="" className="h-16 w-16 rounded-2xl" />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-electric to-violet text-xl font-bold text-white">
              {(profile?.display_name || '?').charAt(0).toUpperCase()}
            </div>
          )}
          <div>
            <div className="text-xs uppercase tracking-wider text-white/40">{t.profile.email}</div>
            <div className="text-white">{profile?.email}</div>
          </div>
        </div>
      </Card>
      <Card className="p-6 space-y-5">
        <div>
          <label className="text-sm font-medium text-white/80">{t.profile.name}</label>
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" className="mt-2" />
        </div>
        <div>
          <label className="text-sm font-medium text-white/80">{t.profile.language}</label>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {languageMeta.map((l) => (
              <button key={l.code} onClick={() => setLang(l.code)}
                className={`rounded-xl border px-3 py-2.5 text-sm transition ${
                  lang === l.code ? 'border-electric bg-electric/10 text-electric-bright' : 'border-white/10 bg-white/5 text-white/70 hover:bg-white/10'
                }`}>
                {l.label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center justify-between pt-2">
          <div className="text-xs text-white/40">
            {t.profile.memberSince}: {profile?.created_at ? new Date(profile.created_at).toLocaleDateString() : '—'}
          </div>
          <Button onClick={handleSave} loading={saving} icon={saved ? <Check size={16} /> : undefined}>
            {saved ? t.profile.saved : t.common.save}
          </Button>
        </div>
      </Card>
    </div>
  );
}