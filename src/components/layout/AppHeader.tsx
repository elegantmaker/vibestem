'use client';

import { Menu, LogOut, Settings } from 'lucide-react';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { LanguageSelector } from '@/components/landing/LanguageSelector';
import { useAuth } from '@/hooks/useAuth';
import { createClient } from '@/lib/supabase/client';
import { useLanguage } from '@/contexts/LanguageContext';

export function AppHeader() {
  const { profile } = useAuth();
  const { t } = useLanguage();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/');
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-20 hidden h-16 items-center justify-between border-b border-white/5 bg-ink-950/80 px-6 backdrop-blur-xl lg:flex">
      <div />
      <div className="flex items-center gap-3">
        <LanguageSelector />
        <div className="relative">
          <button onClick={() => setMenuOpen(!menuOpen)}
            className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-sm text-white/80 hover:bg-white/10 transition">
            {profile?.avatar_url ? (
              <img src={profile.avatar_url} alt="" className="h-6 w-6 rounded-full" />
            ) : (
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-electric to-violet text-xs font-bold text-white">
                {(profile?.display_name || '?').charAt(0).toUpperCase()}
              </div>
            )}
            <span className="max-w-[140px] truncate">{profile?.display_name || 'Student'}</span>
            <Menu size={14} />
          </button>
          {menuOpen && (
            <div className="absolute right-0 mt-2 w-48 overflow-hidden rounded-xl border border-white/10 bg-ink-800 shadow-xl z-50">
              <Link href="/app/settings" onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2 px-3 py-2 text-sm text-white/80 hover:bg-white/5">
                <Settings size={15} /> {t.sidebar.settings}
              </Link>
              <button onClick={handleSignOut}
                className="flex w-full items-center gap-2 px-3 py-2 text-sm text-white/80 hover:bg-white/5">
                <LogOut size={15} /> {t.common.signOut}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}