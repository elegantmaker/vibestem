'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LayoutDashboard, BookOpen, Dumbbell, Gamepad2, User, Settings, LifeBuoy, LogOut } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import { useLanguage } from '@/contexts/LanguageContext';
import { createClient } from '@/lib/supabase/client';

export function Sidebar() {
  const { t } = useLanguage();
  const pathname = usePathname();
  const router = useRouter();

  const items = [
    { href: '/app/dashboard', label: t.sidebar.dashboard, icon: LayoutDashboard },
    { href: '/app/learning', label: t.sidebar.learning, icon: BookOpen },
    { href: '/app/practice', label: t.sidebar.practice, icon: Dumbbell },
    { href: '/app/games', label: t.sidebar.games, icon: Gamepad2 },
    { href: '/app/profile', label: t.sidebar.profile, icon: User },
    { href: '/app/settings', label: t.sidebar.settings, icon: Settings },
    { href: '/app/help', label: t.sidebar.help, icon: LifeBuoy }
  ];

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/');
    router.refresh();
  }

  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 flex-col border-r border-white/5 bg-ink-900/60 backdrop-blur-xl lg:flex">
      <div className="flex h-16 items-center px-6">
        <Link href="/app/dashboard"><Logo /></Link>
      </div>
      <nav className="flex-1 space-y-1 px-3 py-4">
        {items.map((item) => {
          const active = pathname === item.href;
          return (
            <Link key={item.href} href={item.href}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                active ? 'bg-electric/10 text-electric-bright' : 'text-white/70 hover:bg-white/5 hover:text-white'
              }`}>
              <item.icon size={18} />{item.label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-white/5 p-3">
        <button onClick={handleSignOut}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-white/70 hover:bg-white/5 hover:text-white transition">
          <LogOut size={18} />{t.common.signOut}
        </button>
      </div>
    </aside>
  );
}