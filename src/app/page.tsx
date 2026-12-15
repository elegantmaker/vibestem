import { PublicHeader } from '@/components/landing/PublicHeader';
import { Hero } from '@/components/landing/Hero';
import { Features } from '@/components/landing/Features';
import { WhyVibestem } from '@/components/landing/WhyVibestem';
import { PublicFooter } from '@/components/landing/PublicFooter';

export default function HomePage() {
  return (
    <main className="relative min-h-screen overflow-x-hidden">
      <div className="pointer-events-none fixed inset-0 bg-grid opacity-40" />
      <div className="pointer-events-none fixed inset-0 bg-hero-gradient" />
      <div className="relative">
        <PublicHeader />
        <Hero />
        <Features />
        <WhyVibestem />
        <PublicFooter />
      </div>
    </main>
  );
}