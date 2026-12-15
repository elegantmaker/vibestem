'use client';

import React, { useEffect, useState } from 'react';
import { Eye, FlaskConical, Lightbulb, Brain } from 'lucide-react';

type Lang = 'en' | 'uz' | 'ru';

function normalizeLang(raw?: unknown): Lang | null {
  if (typeof raw !== 'string') return null;
  const v = raw.toLowerCase().trim();
  if (v === 'uz' || v === 'uzb' || v === 'oz' || v.startsWith('uz-')) return 'uz';
  if (v === 'ru' || v === 'rus' || v.startsWith('ru-')) return 'ru';
  if (v === 'en' || v === 'eng' || v.startsWith('en-')) return 'en';
  return null;
}

function detectPlatformLang(): Lang {
  if (typeof window === 'undefined') return 'en';
  const params = new URLSearchParams(window.location.search);
  const fromQuery = normalizeLang(params.get('lang') || params.get('locale'));
  if (fromQuery) return fromQuery;

  try {
    for (const key of ['lang', 'language', 'locale', 'vibestem_lang', 'NEXT_LOCALE']) {
      const val = normalizeLang(window.localStorage.getItem(key));
      if (val) return val;
    }
  } catch {
    // ignore storage errors
  }

  return normalizeLang(document.documentElement.lang) || 'en';
}

const PILLARS_COPY: Record<
  Lang,
  {
    title: string;
    subtitle: string;
    items: { title: string; desc: string }[];
  }
> = {
  en: {
    title: 'Why VIBESTEM',
    subtitle: 'We believe understanding comes from doing.',
    items: [
      { title: 'Visualize', desc: 'See abstract ideas become concrete shapes and motion.' },
      { title: 'Experiment', desc: 'Change variables and observe what really happens.' },
      { title: 'Discover', desc: 'Find patterns that textbooks only describe.' },
      { title: 'Understand', desc: 'Build real intuition, not just memorized formulas.' },
    ],
  },
  uz: {
    title: 'Nima uchun VIBESTEM?',
    subtitle: 'Haqiqiy tushunish amaliyot orqali shakllanadi.',
    items: [
      { title: 'Tasavvur qil', desc: 'Murakkab g‘oyalarni aniq shakl va harakatda ko‘ring.' },
      { title: 'Tajriba o‘tkaz', desc: 'O‘zgaruvchilarni o‘zgartiring va natijani kuzating.' },
      { title: 'Kashf et', desc: 'Darsliklarda faqat yozilgan qonuniyatlarni toping.' },
      { title: 'Angla', desc: 'Yodlangan formulalar o‘rniga mustahkam tushuncha yarating.' },
    ],
  },
  ru: {
    title: 'Почему VIBESTEM',
    subtitle: 'Настоящее понимание рождается через практику.',
    items: [
      { title: 'Визуализируй', desc: 'Увидьте абстрактные идеи в движении и формах.' },
      { title: 'Экспериментируй', desc: 'Меняйте параметры и наблюдайте реальный отклик.' },
      { title: 'Открывай', desc: 'Находите закономерности, которые учебники лишь описывают.' },
      { title: 'Понимай', desc: 'Формируйте живую интуицию вместо зубрёжки формул.' },
    ],
  },
};

export function WhyVibestem() {
  const [lang, setLang] = useState<Lang>('en');
  const [activeIdx, setActiveIdx] = useState<number>(2);

  useEffect(() => {
    const sync = (event?: Event) => {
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

    sync();

    const observer = new MutationObserver(() => {
      const htmlLang = normalizeLang(document.documentElement.lang);
      if (htmlLang) setLang(htmlLang);
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

    window.addEventListener('storage', sync);
    window.addEventListener('languagechange', sync);
    window.addEventListener('langchange', sync);
    window.addEventListener('vibestem:lang-change', sync);

    return () => {
      observer.disconnect();
      window.removeEventListener('storage', sync);
      window.removeEventListener('languagechange', sync);
      window.removeEventListener('langchange', sync);
      window.removeEventListener('vibestem:lang-change', sync);
    };
  }, []);

  const copy = PILLARS_COPY[lang];
  const icons = [
    <Eye key="eye" size={28} strokeWidth={2} />,
    <FlaskConical key="flask" size={28} strokeWidth={2} />,
    <Lightbulb key="bulb" size={28} strokeWidth={2} />,
    <Brain key="brain" size={28} strokeWidth={2} />,
  ];

  return (
    <section className="vs-why-section">
      <style>{`
        .vs-why-section {
          padding: 56px 20px;
          max-width: 1220px;
          margin: 0 auto;
        }
        .vs-why-header {
          text-align: center;
          margin-bottom: 32px;
        }
        .vs-why-title {
          font-size: clamp(28px, 3.6vw, 40px);
          font-weight: 800;
          letter-spacing: -0.02em;
          color: #ffffff;
          margin: 0;
        }
        .vs-why-subtitle {
          margin-top: 8px;
          font-size: 15px;
          color: rgba(148, 163, 184, 0.9);
        }
        .vs-why-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 16px;
        }
        .vs-pillar-card {
          border-radius: 16px;
          border: 1px solid rgba(148, 163, 184, 0.16);
          background: rgba(7, 13, 25, 0.78);
          padding: 18px;
          cursor: pointer;
          transition: border-color 0.22s ease, box-shadow 0.22s ease, transform 0.22s ease;
        }
        .vs-pillar-card:hover {
          border-color: rgba(56, 189, 248, 0.42);
          transform: translateY(-2px);
        }
        .vs-pillar-card.is-active {
          border-color: rgba(56, 189, 248, 0.75);
          box-shadow: 0 0 28px rgba(14, 165, 233, 0.2);
          background: linear-gradient(180deg, rgba(10, 27, 48, 0.88) 0%, rgba(6, 12, 24, 0.9) 100%);
        }
        .vs-pillar-visual {
          height: 82px;
          border-radius: 12px;
          border: 1px solid rgba(56, 189, 248, 0.16);
          background: radial-gradient(circle at 50% 45%, rgba(14, 165, 233, 0.16), rgba(4, 10, 20, 0.75));
          display: flex;
          align-items: center;
          justify-content: center;
          color: #38bdf8;
          margin-bottom: 16px;
        }
        .vs-pillar-heading {
          font-size: 18px;
          font-weight: 700;
          color: #ffffff;
          margin: 0 0 6px;
        }
        .vs-pillar-desc {
          font-size: 13.5px;
          line-height: 1.5;
          color: rgba(148, 163, 184, 0.92);
          margin: 0;
        }
        @media (max-width: 1024px) {
          .vs-why-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }
        @media (max-width: 560px) {
          .vs-why-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <div className="vs-why-header">
        <h2 className="vs-why-title">{copy.title}</h2>
        <p className="vs-why-subtitle">{copy.subtitle}</p>
      </div>

      <div className="vs-why-grid">
        {copy.items.map((item, idx) => (
          <div
            key={item.title}
            role="button"
            tabIndex={0}
            onClick={() => setActiveIdx(idx)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') setActiveIdx(idx);
            }}
            className={`vs-pillar-card ${activeIdx === idx ? 'is-active' : ''}`}
          >
            <div className="vs-pillar-visual">{icons[idx]}</div>
            <h3 className="vs-pillar-heading">{item.title}</h3>
            <p className="vs-pillar-desc">{item.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}