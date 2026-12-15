'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Logo } from '@/components/ui/Logo';
import { Mail, Check, Copy } from 'lucide-react';

type Lang = 'en' | 'uz' | 'ru';

const DEV_EMAIL = 'elegantmeadowl@gmail.com';

const COPY: Record<
  Lang,
  {
    navHome: string;
    navAbout: string;
    navLearning: string;
    navEngineering: string;
    signIn: string;
    startExploring: string;
    badge: string;
    heading: string;
    subtitle: string;
    description: string;
    emailLabel: string;
    emailHint: string;
    copyAction: string;
    copiedAction: string;
    footerTagline: string;
    footerAboutCol: string;
    footerAbout: string;
    footerContact: string;
    footerLegalCol: string;
    footerPrivacy: string;
    footerTerms: string;
    footerLangCol: string;
    copyright: string;
  }
> = {
  en: {
    navHome: 'Home',
    navAbout: 'About',
    navLearning: 'Learning',
    navEngineering: 'Engineering',
    signIn: 'Sign in',
    startExploring: 'Start Exploring',
    badge: 'DIRECT DEVELOPER CHANNEL',
    heading: 'Contact Us',
    subtitle: 'Questions, bug reports, or STEM feedback? Reach out directly.',
    description:
      'VIBESTEM is built for curious students in grades 8–11 exploring math, physics, and engineering. Reach out to the developer directly by email.',
    emailLabel: 'Developer Email',
    emailHint: 'Support, bug reports & feedback',
    copyAction: 'Copy',
    copiedAction: 'Copied',
    footerTagline: 'Explore. Experiment. Understand. Engineer.',
    footerAboutCol: 'About',
    footerAbout: 'About',
    footerContact: 'Contact',
    footerLegalCol: 'Legal',
    footerPrivacy: 'Privacy Policy',
    footerTerms: 'Terms of Service',
    footerLangCol: 'Language',
    copyright: '© 2026 VIBESTEM. All rights reserved.',
  },
  uz: {
    navHome: 'Bosh sahifa',
    navAbout: 'Biz haqimizda',
    navLearning: 'O‘rganish',
    navEngineering: 'Muhandislik',
    signIn: 'Kirish',
    startExploring: 'Boshlash',
    badge: 'Dasturchi bilan to‘g‘ridan-to‘g‘ri aloqa',
    heading: 'Bog‘lanish',
    subtitle: 'Savollar, xatoliklar yoki takliflar bormi? To‘g‘ridan-to‘g‘ri bog‘laning.',
    description:
      'VIBESTEM 8–11-sinf o‘quvchilari uchun matematika, fizika va muhandislikni interaktiv o‘rganish platformasi. Dasturchiga elektron pochta orqali murojaat qiling.',
    emailLabel: 'Dasturchi elektron pochtasi',
    emailHint: 'Yordam, xatoliklar va fikr-mulohaza',
    copyAction: 'Nusxalash',
    copiedAction: 'Nusxalandi',
    footerTagline: 'Kashf et. Tajriba qil. Tushun. Loyihala.',
    footerAboutCol: 'Biz haqimizda',
    footerAbout: 'Biz haqimizda',
    footerContact: 'Bog‘lanish',
    footerLegalCol: 'Huquqiy',
    footerPrivacy: 'Maxfiylik siyosati',
    footerTerms: 'Foydalanish shartlari',
    footerLangCol: 'Til',
    copyright: '© 2026 VIBESTEM. Barcha huquqlar himoyalangan.',
  },
  ru: {
    navHome: 'Главная',
    navAbout: 'О нас',
    navLearning: 'Обучение',
    navEngineering: 'Инженерия',
    signIn: 'Войти',
    startExploring: 'Начать изучение',
    badge: 'ПРЯМАЯ СВЯЗЬ С РАЗРАБОТЧИКОМ',
    heading: 'Контакты',
    subtitle: 'Есть вопросы, нашли баг или хотите поделиться отзывом? Напишите напрямую.',
    description:
      'VIBESTEM — платформа для учеников 8–11 классов, где математика, физика и инженерия раскрываются на практике. Свяжитесь с разработчиком по электронной почте.',
    emailLabel: 'Email разработчика',
    emailHint: 'Поддержка, отчёты об ошибках и отзывы',
    copyAction: 'Копировать',
    copiedAction: 'Скопировано',
    footerTagline: 'Исследуй. Экспериментируй. Понимай. Проектируй.',
    footerAboutCol: 'О проекте',
    footerAbout: 'О нас',
    footerContact: 'Контакты',
    footerLegalCol: 'Правовая информация',
    footerPrivacy: 'Политика конфиденциальности',
    footerTerms: 'Условия использования',
    footerLangCol: 'Язык',
    copyright: '© 2026 VIBESTEM. Все права защищены.',
  },
};

function normalizeLang(raw?: unknown): Lang | null {
  if (typeof raw !== 'string') return null;
  const v = raw.toLowerCase().trim();
  if (v === 'uz' || v === 'uzb' || v === 'oz' || v.startsWith('uz-')) return 'uz';
  if (v === 'ru' || v === 'rus' || v.startsWith('ru-')) return 'ru';
  if (v === 'en' || v === 'eng' || v.startsWith('en-')) return 'en';
  return null;
}

function parseMaybeJsonLang(raw: string | null): Lang | null {
  if (!raw) return null;
  const direct = normalizeLang(raw);
  if (direct) return direct;
  try {
    const parsed = JSON.parse(raw);
    if (typeof parsed === 'string') return normalizeLang(parsed);
    if (parsed && typeof parsed === 'object') {
      const obj = parsed as Record<string, unknown>;
      return (
        normalizeLang(obj.lang) ||
        normalizeLang(obj.language) ||
        normalizeLang(obj.locale) ||
        normalizeLang(obj.currentLang) ||
        null
      );
    }
  } catch {
    // ignore non-JSON
  }
  return null;
}

function detectPlatformLang(): Lang {
  if (typeof window === 'undefined') return 'en';

  const params = new URLSearchParams(window.location.search);
  const fromQuery = normalizeLang(params.get('lang') || params.get('locale'));
  if (fromQuery) return fromQuery;

  const segments = window.location.pathname.split('/').filter(Boolean);
  for (const seg of segments) {
    const fromPath = normalizeLang(seg);
    if (fromPath) return fromPath;
  }

  try {
    const keys = [
      'lang',
      'language',
      'locale',
      'i18nextLng',
      'NEXT_LOCALE',
      'vibestem_lang',
      'vibestem-lang',
      'site_lang',
    ];
    for (const key of keys) {
      const parsed = parseMaybeJsonLang(window.localStorage.getItem(key));
      if (parsed) return parsed;
    }
  } catch {
    // ignore storage access issues
  }

  const cookieMatch = document.cookie.match(/(?:^|;\s*)(?:lang|language|locale|NEXT_LOCALE|vibestem_lang)=([^;]+)/i);
  if (cookieMatch?.[1]) {
    const fromCookie = normalizeLang(decodeURIComponent(cookieMatch[1]));
    if (fromCookie) return fromCookie;
  }

  const htmlLang = normalizeLang(document.documentElement.lang);
  if (htmlLang) return htmlLang;

  return 'en';
}

function ContactSupportIllustration() {
  return (
    <svg viewBox="0 0 460 360" fill="none" className="contact-ill-svg" aria-hidden="true">
      <defs>
        <linearGradient id="waveGrad" x1="20" y1="20" x2="360" y2="330" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.24" />
          <stop offset="55%" stopColor="#6366f1" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#020617" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="screenGrad" x1="230" y1="90" x2="380" y2="215" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1e3a8a" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#0f172a" stopOpacity="0.85" />
        </linearGradient>
        <linearGradient id="accentPill" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#6366f1" />
        </linearGradient>
      </defs>

      <path
        d="M24 22 C 155 12, 238 78, 255 178 C 272 272, 345 304, 424 316 L 24 328 Z"
        fill="url(#waveGrad)"
      />

      <circle cx="96" cy="72" r="5" stroke="rgba(125,211,252,0.45)" strokeWidth="1.5" />
      <path d="M214 58 L220 64 L214 70 L208 64 Z" stroke="rgba(165,243,252,0.45)" strokeWidth="1.4" />
      <rect x="68" y="122" width="32" height="22" rx="4" stroke="rgba(125,211,252,0.48)" strokeWidth="1.5" />
      <path d="M70 124 L84 135 L98 124" stroke="rgba(125,211,252,0.48)" strokeWidth="1.5" />

      <text
        x="162"
        y="108"
        fill="rgba(165,243,252,0.45)"
        fontSize="30"
        fontWeight="700"
        fontFamily="ui-sans-serif, system-ui, sans-serif"
      >
        ?
      </text>

      <rect x="52" y="178" width="44" height="30" rx="12" fill="rgba(56,189,248,0.16)" stroke="rgba(125,211,252,0.45)" strokeWidth="1.4" />
      <circle cx="65" cy="193" r="2" fill="#bae6fd" />
      <circle cx="74" cy="193" r="2" fill="#bae6fd" />
      <circle cx="83" cy="193" r="2" fill="#bae6fd" />

      <path d="M78 302 C 82 245, 114 218, 158 218 C 202 218, 232 246, 238 302 Z" fill="#1d4ed8" fillOpacity="0.72" />
      <path d="M126 218 L158 256 L190 218" stroke="rgba(186,230,253,0.4)" strokeWidth="2" />

      <circle cx="158" cy="172" r="27" fill="#93c5fd" fillOpacity="0.85" />
      <path d="M134 162 C 138 144, 174 142, 182 162 C 168 158, 148 158, 134 162 Z" fill="#0f172a" />
      <path d="M129 172 C 129 150, 143 137, 158 137 C 173 137, 187 150, 187 172" stroke="#67e8f9" strokeWidth="2.5" fill="none" />
      <rect x="124" y="164" width="9" height="18" rx="4.5" fill="url(#accentPill)" />
      <rect x="183" y="164" width="9" height="18" rx="4.5" fill="url(#accentPill)" />
      <path d="M185 180 C 180 192, 168 194, 159 191" stroke="#67e8f9" strokeWidth="2" strokeLinecap="round" />

      <rect x="242" y="104" width="144" height="98" rx="10" fill="url(#screenGrad)" stroke="rgba(125,211,252,0.5)" strokeWidth="1.6" />
      <rect x="252" y="114" width="124" height="76" rx="5" fill="rgba(2, 6, 23, 0.55)" />
      <path d="M262 158 L286 140 L310 152 L336 128 L364 142" stroke="#67e8f9" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="336" cy="128" r="3.5" fill="#a5f3fc" />

      <path d="M304 202 L296 296 L332 296 L324 202 Z" fill="rgba(148,163,184,0.35)" />
      <rect x="338" y="264" width="66" height="13" rx="3" fill="rgba(99,102,241,0.32)" stroke="rgba(165,243,252,0.35)" strokeWidth="1.2" />
      <rect x="344" y="277" width="62" height="13" rx="3" fill="rgba(56,189,248,0.25)" stroke="rgba(125,211,252,0.35)" strokeWidth="1.2" />

      <line x1="42" y1="302" x2="424" y2="302" stroke="rgba(186,230,253,0.45)" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export default function ContactPage() {
  const [lang, setLang] = useState<Lang>('en');
  const [copied, setCopied] = useState(false);

  const t = COPY[lang];

  const applyLanguage = (nextLang: Lang) => {
    setLang(nextLang);
    if (typeof window !== 'undefined') {
      document.documentElement.lang = nextLang;
      try {
        window.localStorage.setItem('lang', nextLang);
        window.localStorage.setItem('locale', nextLang);
        window.localStorage.setItem('vibestem_lang', nextLang);
        document.cookie = `lang=${nextLang}; path=/; max-age=31536000; SameSite=Lax`;
      } catch {
        // ignore storage errors
      }
      window.dispatchEvent(new CustomEvent('vibestem:lang-change', { detail: { lang: nextLang } }));
    }
  };

  useEffect(() => {
    const syncLang = (event?: Event) => {
      if (event && 'detail' in event) {
        const detail = (event as CustomEvent<unknown>).detail;
        const fromDetail =
          typeof detail === 'string'
            ? normalizeLang(detail)
            : detail && typeof detail === 'object'
              ? normalizeLang((detail as Record<string, unknown>).lang) ||
                normalizeLang((detail as Record<string, unknown>).locale)
              : null;
        if (fromDetail) {
          setLang(fromDetail);
          return;
        }
      }
      setLang(detectPlatformLang());
    };

    syncLang();

    const observer = new MutationObserver(() => {
      const fromHtml = normalizeLang(document.documentElement.lang);
      if (fromHtml) setLang(fromHtml);
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['lang'],
    });

    window.addEventListener('storage', syncLang);
    window.addEventListener('languagechange', syncLang);
    window.addEventListener('langchange', syncLang);
    window.addEventListener('vibestem:lang-change', syncLang);

    return () => {
      observer.disconnect();
      window.removeEventListener('storage', syncLang);
      window.removeEventListener('languagechange', syncLang);
      window.removeEventListener('langchange', syncLang);
      window.removeEventListener('vibestem:lang-change', syncLang);
    };
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(DEV_EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard restrictions
    }
  };

  return (
    <div className="stem-contact-root">
      <style>{`
        .stem-contact-root {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          background:
            radial-gradient(ellipse 75% 45% at 50% 0%, rgba(30, 64, 175, 0.16) 0%, rgba(2, 6, 17, 0) 65%),
            #02040a;
          color: #f8fafc;
        }

        .stem-topbar {
          width: 100%;
          border-bottom: 1px solid rgba(148, 163, 184, 0.12);
          background: rgba(2, 5, 14, 0.85);
          backdrop-filter: blur(10px);
        }
        .stem-topbar-inner {
          max-width: 1200px;
          margin: 0 auto;
          padding: 16px 24px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
        }
        .stem-nav-links {
          display: flex;
          align-items: center;
          gap: 24px;
          font-size: 14px;
          color: rgba(226, 232, 240, 0.82);
        }
        .stem-nav-links a {
          color: inherit;
          text-decoration: none;
          transition: color 0.2s ease;
        }
        .stem-nav-links a:hover {
          color: #ffffff;
        }
        .stem-nav-actions {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .stem-lang-select {
          background: rgba(15, 23, 42, 0.78);
          border: 1px solid rgba(148, 163, 184, 0.24);
          color: #f8fafc;
          border-radius: 8px;
          padding: 7px 10px;
          font-size: 13px;
          cursor: pointer;
          outline: none;
        }
        .stem-signin-link {
          color: rgba(241, 245, 249, 0.9);
          font-size: 14px;
          font-weight: 500;
          text-decoration: none;
          padding: 7px 10px;
        }
        .stem-signin-link:hover {
          color: #ffffff;
        }
        .stem-cta-btn {
          background: linear-gradient(135deg, #2563eb 0%, #3b82f6 100%);
          color: #ffffff;
          font-size: 14px;
          font-weight: 600;
          text-decoration: none;
          padding: 9px 16px;
          border-radius: 9px;
          box-shadow: 0 6px 20px rgba(37, 99, 235, 0.35);
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }
        .stem-cta-btn:hover {
          transform: translateY(-1px);
          box-shadow: 0 10px 24px rgba(59, 130, 246, 0.45);
        }

        .contact-main {
          flex: 1;
          max-width: 1120px;
          width: 100%;
          margin: 0 auto;
          padding: 56px 24px 72px;
          display: flex;
          align-items: center;
        }

        .contact-shell {
          width: 100%;
          border-radius: 18px;
          border: 1px solid rgba(148, 163, 184, 0.16);
          background: rgba(8, 13, 26, 0.68);
          padding: 36px 32px;
          box-shadow: 0 24px 64px rgba(0, 0, 0, 0.45);
        }

        .contact-split {
          display: grid;
          grid-template-columns: 1fr 1.05fr;
          gap: 36px;
          align-items: center;
        }

        .contact-visual-box {
          border-radius: 14px;
          border: 1px solid rgba(148, 163, 184, 0.14);
          background: linear-gradient(160deg, rgba(15, 23, 42, 0.72) 0%, rgba(6, 11, 24, 0.85) 100%);
          padding: 14px;
          overflow: hidden;
        }
        .contact-ill-svg {
          width: 100%;
          height: auto;
          display: block;
        }

        .contact-badge {
          display: inline-flex;
          align-items: center;
          font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
          font-size: 11px;
          letter-spacing: 0.14em;
          color: #7dd3fc;
          padding: 5px 10px;
          border-radius: 999px;
          border: 1px solid rgba(125, 211, 252, 0.24);
          background: rgba(14, 165, 233, 0.1);
          margin-bottom: 14px;
        }

        .contact-heading {
          font-size: clamp(32px, 4.2vw, 44px);
          font-weight: 800;
          letter-spacing: -0.025em;
          color: #ffffff;
          line-height: 1.12;
        }

        .contact-subtitle {
          margin-top: 10px;
          font-size: 16px;
          line-height: 1.55;
          color: rgba(226, 232, 240, 0.9);
        }

        .contact-desc {
          margin-top: 10px;
          font-size: 14.5px;
          line-height: 1.65;
          color: rgba(148, 163, 184, 0.92);
        }

        .contact-email-card {
          margin-top: 24px;
          border-radius: 14px;
          border: 1px solid rgba(148, 163, 184, 0.16);
          background: rgba(10, 17, 34, 0.78);
          padding: 18px;
          display: flex;
          flex-direction: column;
          gap: 14px;
          transition: border-color 0.2s ease, background 0.2s ease;
        }
        .contact-email-card:hover {
          border-color: rgba(125, 211, 252, 0.36);
          background: rgba(13, 23, 45, 0.9);
        }

        .contact-item-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }
        .contact-item-meta {
          display: flex;
          align-items: center;
          gap: 11px;
        }
        .contact-icon-badge {
          width: 38px;
          height: 38px;
          border-radius: 10px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          background: rgba(56, 189, 248, 0.14);
          border: 1px solid rgba(125, 211, 252, 0.25);
          color: #7dd3fc;
          flex-shrink: 0;
        }
        .contact-item-label {
          font-size: 13px;
          font-weight: 600;
          color: rgba(226, 232, 240, 0.92);
        }
        .contact-item-hint {
          font-size: 12px;
          color: rgba(148, 163, 184, 0.82);
          margin-top: 1px;
        }

        .contact-email-row {
          padding-top: 12px;
          border-top: 1px solid rgba(148, 163, 184, 0.12);
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          flex-wrap: wrap;
        }

        .contact-item-value {
          font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
          font-size: 14px;
          font-weight: 600;
          color: #f0f9ff;
          word-break: break-all;
        }

        .contact-copy-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-size: 12.5px;
          font-weight: 500;
          color: rgba(226, 232, 240, 0.92);
          background: rgba(30, 41, 59, 0.72);
          border: 1px solid rgba(148, 163, 184, 0.22);
          border-radius: 8px;
          padding: 6px 11px;
          cursor: pointer;
          transition: color 0.2s ease, border-color 0.2s ease, background 0.2s ease;
        }
        .contact-copy-btn:hover {
          color: #ffffff;
          border-color: rgba(125, 211, 252, 0.45);
          background: rgba(51, 65, 85, 0.85);
        }

        .stem-footer {
          border-top: 1px solid rgba(148, 163, 184, 0.14);
          background: #02040a;
          padding: 40px 24px 28px;
        }
        .stem-footer-inner {
          max-width: 1200px;
          margin: 0 auto;
        }
        .stem-footer-grid {
          display: grid;
          grid-template-columns: 1.5fr 1fr 1fr 1fr;
          gap: 32px;
          padding-bottom: 28px;
        }
        .stem-footer-tagline {
          margin-top: 12px;
          font-size: 13.5px;
          color: rgba(148, 163, 184, 0.85);
        }
        .stem-footer-col-title {
          font-size: 13px;
          font-weight: 600;
          color: #f8fafc;
          margin-bottom: 12px;
        }
        .stem-footer-links {
          display: flex;
          flex-direction: column;
          gap: 8px;
          font-size: 13.5px;
          color: rgba(148, 163, 184, 0.85);
        }
        .stem-footer-links a {
          color: inherit;
          text-decoration: none;
        }
        .stem-footer-links a:hover {
          color: #ffffff;
        }
        .stem-footer-bottom {
          border-top: 1px solid rgba(148, 163, 184, 0.1);
          padding-top: 18px;
          text-align: center;
          font-size: 12.5px;
          color: rgba(148, 163, 184, 0.65);
        }

        @media (max-width: 900px) {
          .stem-nav-links {
            display: none;
          }
          .contact-split {
            grid-template-columns: 1fr;
          }
          .stem-footer-grid {
            grid-template-columns: 1fr 1fr;
          }
        }

        @media (max-width: 600px) {
          .contact-shell {
            padding: 24px 18px;
          }
          .stem-footer-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <header className="stem-topbar">
        <div className="stem-topbar-inner">
          <Link href="/" style={{ textDecoration: 'none' }}>
            <Logo size={34} />
          </Link>

          <nav className="stem-nav-links" aria-label="Main navigation">
            <Link href="/">{t.navHome}</Link>
            <Link href="/about">{t.navAbout}</Link>
            <Link href="/learning">{t.navLearning}</Link>
            <Link href="/engineering">{t.navEngineering}</Link>
          </nav>

          <div className="stem-nav-actions">
            <select
              aria-label={t.footerLangCol}
              value={lang}
              onChange={(e) => applyLanguage(e.target.value as Lang)}
              className="stem-lang-select"
            >
              <option value="en">EN</option>
              <option value="uz">UZ</option>
              <option value="ru">RU</option>
            </select>
            <Link href="/login" className="stem-signin-link">
              {t.signIn}
            </Link>
            <Link href="/login" className="stem-cta-btn">
              {t.startExploring}
            </Link>
          </div>
        </div>
      </header>

      <main className="contact-main">
        <section className="contact-shell">
          <div className="contact-split">
            <div className="contact-visual-box">
              <ContactSupportIllustration />
            </div>

            <div>
              <span className="contact-badge">{t.badge}</span>
              <h1 className="contact-heading">{t.heading}</h1>
              <p className="contact-subtitle">{t.subtitle}</p>
              <p className="contact-desc">{t.description}</p>

              <div className="contact-email-card">
                <div className="contact-item-top">
                  <div className="contact-item-meta">
                    <span className="contact-icon-badge">
                      <Mail size={18} />
                    </span>
                    <div>
                      <div className="contact-item-label">{t.emailLabel}</div>
                      <div className="contact-item-hint">{t.emailHint}</div>
                    </div>
                  </div>
                </div>

                <div className="contact-email-row">
                  <span className="contact-item-value">{DEV_EMAIL}</span>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="contact-copy-btn"
                  >
                    {copied ? <Check size={14} /> : <Copy size={14} />}
                    {copied ? t.copiedAction : t.copyAction}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="stem-footer">
        <div className="stem-footer-inner">
          <div className="stem-footer-grid">
            <div>
              <Logo size={32} />
              <p className="stem-footer-tagline">{t.footerTagline}</p>
            </div>

            <div>
              <div className="stem-footer-col-title">{t.footerAboutCol}</div>
              <div className="stem-footer-links">
                <Link href="/about">{t.footerAbout}</Link>
                <Link href="/contact">{t.footerContact}</Link>
              </div>
            </div>

            <div>
              <div className="stem-footer-col-title">{t.footerLegalCol}</div>
              <div className="stem-footer-links">
                <Link href="/privacy">{t.footerPrivacy}</Link>
                <Link href="/terms">{t.footerTerms}</Link>
              </div>
            </div>

            <div>
              <div className="stem-footer-col-title">{t.footerLangCol}</div>
              <select
                aria-label={t.footerLangCol}
                value={lang}
                onChange={(e) => applyLanguage(e.target.value as Lang)}
                className="stem-lang-select"
              >
                <option value="en">EN</option>
                <option value="uz">UZ</option>
                <option value="ru">RU</option>
              </select>
            </div>
          </div>

          <div className="stem-footer-bottom">{t.copyright}</div>
        </div>
      </footer>
    </div>
  );
}