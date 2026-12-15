'use client';

import { useEffect, useState } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { MobileNav } from '@/components/layout/MobileNav';
import { AppHeader } from '@/components/layout/AppHeader';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const sidebarOffset = isDesktop ? (collapsed ? 80 : 288) : 0;

  return (
    <div className="relative flex min-h-screen overflow-x-clip bg-[#030610] text-slate-50">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            'radial-gradient(ellipse 75% 50% at 18% 0%, rgba(20, 184, 166, 0.14) 0%, transparent 60%), radial-gradient(ellipse 65% 55% at 88% 15%, rgba(168, 85, 247, 0.14) 0%, transparent 62%), radial-gradient(ellipse 80% 60% at 50% 100%, rgba(14, 165, 233, 0.1) 0%, transparent 65%)',
        }}
      />

      <Sidebar
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((prev) => !prev)}
      />

      <div
        style={{
          marginLeft: `${sidebarOffset}px`,
          transition: 'margin-left 0.3s cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className="relative z-10 flex min-w-0 flex-1 flex-col"
      >
        <AppHeader />
        <MobileNav />
        <main className="flex-1 px-4 py-4 sm:px-6 lg:px-8 lg:py-5">{children}</main>
      </div>
    </div>
  );
}