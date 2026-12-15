'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  BookOpen,
  Dumbbell,
  Gamepad2,
  User,
  Settings,
  LifeBuoy,
  LogOut,
  ChevronsLeft,
  ChevronsRight,
} from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/hooks/useAuth';
import { createClient } from '@/lib/supabase/client';

interface SidebarProps {
  collapsed?: boolean;
  onToggleCollapse?: () => void;
}

export function Sidebar({ collapsed: controlledCollapsed, onToggleCollapse }: SidebarProps) {
  const { t } = useLanguage();
  const { profile } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [internalCollapsed, setInternalCollapsed] = useState(false);

  const isCollapsed = controlledCollapsed ?? internalCollapsed;
  const handleToggle = () => {
    if (onToggleCollapse) {
      onToggleCollapse();
    } else {
      setInternalCollapsed((prev) => !prev);
    }
  };

  const items = [
    { href: '/app/dashboard', label: t.sidebar.dashboard, icon: LayoutDashboard },
    { href: '/app/learning', label: t.sidebar.learning, icon: BookOpen },
    { href: '/app/practice', label: t.sidebar.practice, icon: Dumbbell },
    { href: '/app/games', label: t.sidebar.games, icon: Gamepad2 },
    { href: '/app/profile', label: t.sidebar.profile, icon: User },
    { href: '/app/settings', label: t.sidebar.settings, icon: Settings },
    { href: '/app/help', label: t.sidebar.help, icon: LifeBuoy },
  ];

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/');
    router.refresh();
  }

  const displayName = profile?.display_name || 'Student';
  const initial = displayName.charAt(0).toUpperCase() || 'S';

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-30 hidden overflow-hidden rounded-r-[36px] bg-gradient-to-b from-[rgba(5,11,23,0.96)] via-[rgba(4,8,16,0.96)] to-[rgba(5,7,14,0.97)] shadow-[8px_0_48px_rgba(0,0,0,0.5)] backdrop-blur-2xl transition-all duration-300 lg:block ${
        isCollapsed ? 'w-20' : 'w-72'
      }`}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-200/25 to-transparent" />
        <div className="absolute -top-40 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-cyan-400/[0.08] blur-[110px]" />
        <div className="absolute -bottom-32 -right-24 h-80 w-80 rounded-full bg-violet-500/[0.08] blur-[110px]" />
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(148,210,255,0.65) 1px, transparent 1px), linear-gradient(90deg, rgba(148,210,255,0.65) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
            maskImage: 'radial-gradient(ellipse 95% 55% at 50% 0%, black 25%, transparent 82%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 95% 55% at 50% 0%, black 25%, transparent 82%)',
          }}
        />
        <svg
          className="absolute -right-40 -top-32 h-[460px] w-[460px] opacity-[0.16]"
          viewBox="0 0 460 460"
          fill="none"
        >
          <circle cx="230" cy="230" r="220" stroke="rgba(94,234,212,0.55)" strokeWidth="1" />
          <circle cx="230" cy="230" r="180" stroke="rgba(94,234,212,0.35)" strokeWidth="1" strokeDasharray="4 7" />
          <circle cx="230" cy="230" r="130" stroke="rgba(148,200,255,0.28)" strokeWidth="1" />
        </svg>
        <svg
          className="absolute -bottom-32 -left-28 h-[340px] w-[340px] opacity-[0.12]"
          viewBox="0 0 340 340"
          fill="none"
        >
          <circle cx="170" cy="170" r="150" stroke="rgba(148,200,255,0.5)" strokeWidth="1" />
          <circle cx="170" cy="170" r="100" stroke="rgba(94,234,212,0.28)" strokeWidth="1" strokeDasharray="3 6" />
        </svg>
      </div>

      <div className="relative z-10 flex h-full flex-col">
        <div
          className={`relative flex h-16 items-center border-b border-white/[0.05] px-4 ${
            isCollapsed ? 'justify-center' : 'justify-between'
          }`}
        >
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-cyan-300/20 to-transparent" />
          {!isCollapsed && (
            <Link href="/app/dashboard" className="min-w-0">
              <Logo />
            </Link>
          )}
          <button
            type="button"
            onClick={handleToggle}
            title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.04] text-white/60 backdrop-blur-md transition hover:border-cyan-300/30 hover:bg-cyan-400/[0.08] hover:text-cyan-200"
          >
            {isCollapsed ? <ChevronsRight size={16} /> : <ChevronsLeft size={16} />}
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {items.map((item) => {
            const active = pathname === item.href;
            const IconComponent = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                title={isCollapsed ? item.label : undefined}
                className={`group relative flex items-center rounded-xl py-2.5 text-sm font-medium transition-all duration-200 ${
                  isCollapsed ? 'justify-center px-2' : 'gap-3 px-3.5'
                } ${
                  active
                    ? 'border border-cyan-300/[0.28] bg-gradient-to-r from-cyan-400/[0.14] via-cyan-400/[0.06] to-transparent text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_0_22px_-10px_rgba(34,211,238,0.55)]'
                    : 'border border-transparent text-white/65 hover:border-white/[0.07] hover:bg-white/[0.035] hover:text-white'
                }`}
              >
                {active && !isCollapsed && (
                  <span
                    className="absolute left-0 top-1/2 h-5 w-[2px] -translate-y-1/2 rounded-full bg-cyan-300 shadow-[0_0_10px_2px_rgba(34,211,238,0.65)]"
                    aria-hidden="true"
                  />
                )}
                <IconComponent
                  size={18}
                  className={
                    active
                      ? 'shrink-0 text-cyan-200'
                      : 'shrink-0 text-white/50 transition group-hover:text-white/80'
                  }
                />
                {!isCollapsed && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="relative p-3 pt-2">
          <div className="pointer-events-none absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-white/[0.08] to-transparent" />

          <div className="space-y-2">
            <button
              type="button"
              onClick={handleSignOut}
              title={isCollapsed ? t.common.signOut : undefined}
              className={`group flex w-full items-center rounded-xl py-2 text-sm font-medium text-white/55 transition-all duration-200 hover:bg-white/[0.035] hover:text-white ${
                isCollapsed ? 'justify-center px-2' : 'gap-3 px-3.5'
              }`}
            >
              <LogOut
                size={18}
                className="shrink-0 text-white/45 transition group-hover:text-white/80"
              />
              {!isCollapsed && <span className="truncate">{t.common.signOut}</span>}
            </button>

            <Link
              href="/app/profile"
              title={displayName}
              className={`group relative flex items-center overflow-hidden rounded-2xl border border-white/[0.08] bg-gradient-to-b from-white/[0.055] to-white/[0.015] p-2.5 backdrop-blur-xl transition-all duration-200 hover:border-cyan-300/25 hover:from-white/[0.075] hover:to-white/[0.025] ${
                isCollapsed ? 'justify-center' : 'gap-3'
              }`}
            >
              <span
                className="pointer-events-none absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent"
                aria-hidden="true"
              />
              <div className="relative shrink-0">
                <div
                  className="absolute -inset-1 rounded-2xl bg-cyan-400/25 opacity-0 blur transition duration-300 group-hover:opacity-100"
                  aria-hidden="true"
                />
                {profile?.avatar_url ? (
                  <img
                    src={profile.avatar_url}
                    alt={displayName}
                    className="relative h-9 w-9 rounded-xl border border-cyan-300/30 object-cover"
                  />
                ) : (
                  <div className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-300/30 bg-gradient-to-br from-cyan-400 via-teal-500 to-violet-500 text-sm font-bold text-slate-950">
                    {initial}
                  </div>
                )}
              </div>
              {!isCollapsed && (
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-semibold text-white">{displayName}</div>
                  <div className="truncate text-[11px] font-medium text-cyan-300/75">
                    {t.sidebar.profile}
                  </div>
                </div>
              )}
            </Link>
          </div>
        </div>
      </div>
    </aside>
  );
}