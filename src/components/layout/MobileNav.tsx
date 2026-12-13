'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, BookOpen, Dumbbell, Gamepad2, User } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

export function MobileNav() {
  const { t } = useLanguage();
  const pathname = usePathname();
  const items = [
    { href: '/app/dashboard', label: t.sidebar.dashboard, icon: LayoutDashboard },
    { href: '/app/learning', label: t.sidebar.learning, icon: BookOpen },
    { href: '/app/practice', label: t.sidebar.practice, icon: Dumbbell },
    { href: '/app/games', label: t.sidebar.games, icon: Gamepad2 },
    { href: '/app/profile', label: t.sidebar.profile, icon: User }
  ];

  return (
    <nav className="sticky top-0 z-20 flex items-center justify-around border-b border-white/5 bg-ink-900/80 px-2 py-2 backdrop-blur-xl lg:hidden">
      {items.map((item) => {
        const active = pathname === item.href;
        return (
          <Link key={item.href} href={item.href}
            className={`flex flex-1 flex-col items-center gap-1 rounded-lg px-2 py-1.5 text-[10px] font-medium transition ${
              active ? 'text-electric-bright' : 'text-white/60'
            }`}>
            <item.icon size={18} />
            <span className="truncate">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}