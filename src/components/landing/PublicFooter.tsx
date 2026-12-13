'use client';

import Link from 'next/link';
import { Logo } from '@/components/ui/Logo';
import { LanguageSelector } from './LanguageSelector';
import { useLanguage } from '@/contexts/LanguageContext';

export function PublicFooter() {
  const { t } = useLanguage();
  return (
    <footer className="relative border-t border-white/5 bg-ink-900/50">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm">
            <Logo />
            <p className="mt-4 text-sm text-white/50">{t.common.tagline}</p>
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            <div>
              <h4 className="text-sm font-semibold text-white">{t.landing.footerAbout}</h4>
              <ul className="mt-3 space-y-2 text-sm">
                <li><Link href="/about" className="text-white/60 hover:text-white">{t.landing.footerAbout}</Link></li>
                <li><Link href="/contact" className="text-white/60 hover:text-white">{t.landing.footerContact}</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white">Legal</h4>
              <ul className="mt-3 space-y-2 text-sm">
                <li><Link href="/privacy" className="text-white/60 hover:text-white">{t.landing.footerPrivacy}</Link></li>
                <li><Link href="/terms" className="text-white/60 hover:text-white">{t.landing.footerTerms}</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white">Language</h4>
              <div className="mt-3"><LanguageSelector /></div>
            </div>
          </div>
        </div>
        <div className="mt-10 border-t border-white/5 pt-6 text-center text-xs text-white/40">
          © {new Date().getFullYear()} VIBESTEM. {t.landing.footerRights}
        </div>
      </div>
    </footer>
  );
}