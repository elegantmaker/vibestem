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
    { href: '/app/profile', label: t.sidebar.profile, icon: User },
  ];

  return (
    <nav className="sticky top-0 z-20 flex items-center justify-around border-b border-white/[0.06] bg-[rgba(4,7,15,0.95)] px-2 py-2 backdrop-blur-2xl lg:hidden">
      {items.map((item) => {
        const active = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`group relative flex flex-1 flex-col items-center gap-1 rounded-lg px-2 py-1.5 text-[10px] font-medium transition-all ${
              active ? 'text-cyan-200' : 'text-white/55 hover:text-white/85'
            }`}
          >
            {active && (
              <span
                className="absolute -bottom-0.5 left-1/2 h-[2px] w-8 -translate-x-1/2 rounded-full bg-cyan-300 shadow-[0_0_8px_1px_rgba(34,211,238,0.6)]"
                aria-hidden="true"
              />
            )}
            <item.icon size={18} className={active ? 'text-cyan-200' : ''} />
            <span className="truncate">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}