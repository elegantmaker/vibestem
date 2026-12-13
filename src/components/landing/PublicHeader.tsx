'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Menu, X } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import { Button } from '@/components/ui/Button';
import { LanguageSelector } from './LanguageSelector';
import { useLanguage } from '@/contexts/LanguageContext';

export function PublicHeader() {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-white/5 bg-ink-950/70 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center"><Logo /></Link>

        <nav className="hidden items-center gap-7 md:flex">
          <Link href="/" className="text-sm text-white/70 hover:text-white transition">{t.nav.home}</Link>
          <Link href="/about" className="text-sm text-white/70 hover:text-white transition">{t.nav.about}</Link>
          <Link href="/#features" className="text-sm text-white/70 hover:text-white transition">{t.nav.learning}</Link>
          <Link href="/#subjects" className="text-sm text-white/70 hover:text-white transition">{t.nav.engineering}</Link>
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <LanguageSelector />
          <Link href="/login"><Button variant="ghost" size="sm">{t.common.signIn}</Button></Link>
          <Link href="/login"><Button size="sm">{t.common.startExploring}</Button></Link>
        </div>

        <button onClick={() => setOpen(!open)} className="rounded-lg p-2 text-white/70 hover:bg-white/5 md:hidden" aria-label="Menu">
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {open && (
        <div className="border-t border-white/5 bg-ink-900 md:hidden">
          <div className="space-y-1 px-4 py-4">
            <Link href="/" onClick={() => setOpen(false)} className="block rounded-lg px-3 py-2 text-sm text-white/80 hover:bg-white/5">{t.nav.home}</Link>
            <Link href="/about" onClick={() => setOpen(false)} className="block rounded-lg px-3 py-2 text-sm text-white/80 hover:bg-white/5">{t.nav.about}</Link>
            <Link href="/#features" onClick={() => setOpen(false)} className="block rounded-lg px-3 py-2 text-sm text-white/80 hover:bg-white/5">{t.nav.learning}</Link>
            <Link href="/#subjects" onClick={() => setOpen(false)} className="block rounded-lg px-3 py-2 text-sm text-white/80 hover:bg-white/5">{t.nav.engineering}</Link>
            <div className="pt-2"><LanguageSelector /></div>
            <div className="flex gap-2 pt-3">
              <Link href="/login" className="flex-1"><Button variant="outline" className="w-full">{t.common.signIn}</Button></Link>
              <Link href="/login" className="flex-1"><Button className="w-full">{t.common.startExploring}</Button></Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}