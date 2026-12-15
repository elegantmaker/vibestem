'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  FlaskConical,
  Shapes,
  Waves,
  Cog,
  Brain,
  Gamepad2,
  ArrowRight,
} from 'lucide-react';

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

const MODULES_COPY: Record<
  Lang,
  {
    openLabel: string;
    cards: { title: string; desc: string; footerTag: string }[];
  }
> = {
  en: {
    openLabel: 'Open',
    cards: [
      {
        title: 'Interactive science laboratories',
        desc: 'Adjust experiment parameters in real time and observe live outcomes.',
        footerTag: '60 FPS REAL-TIME SOLVER',
      },
      {
        title: 'Visual mathematics',
        desc: 'Explore functions, vectors, and spatial geometry in dynamic motion.',
        footerTag: 'PARAMETRIC ENGINE',
      },
      {
        title: 'Physics experiments',
        desc: 'Test wave interference, optics, and mechanics principles hands-on.',
        footerTag: 'WAVE & FIELD SANDBOX',
      },
      {
        title: 'Engineering Academy',
        desc: 'Design circuits, mechanical linkages, and system architectures.',
        footerTag: 'CIRCUIT & CAD STUDIO',
      },
      {
        title: 'Intelligent practice',
        desc: 'Adaptive problem sets that explain every mistake with visual diagnostics.',
        footerTag: 'ADAPTIVE DIAGNOSTICS',
      },
      {
        title: 'Educational games',
        desc: 'Learn through science missions grounded in real physics and logic.',
        footerTag: 'INTERACTIVE CHALLENGES',
      },
    ],
  },
  uz: {
    openLabel: 'Ochish',
    cards: [
      {
        title: 'Interaktiv fan laboratoriyalari',
        desc: 'Tajriba parametrlarini real vaqtda sozlang va natijalarni kuzating.',
        footerTag: '60 FPS REAL-TIME SOLVER',
      },
      {
        title: 'Vizual matematika',
        desc: 'Funksiyalar, vektorlar va fazoviy geometriyani harakatda o‘rganing.',
        footerTag: 'PARAMETRIC ENGINE',
      },
      {
        title: 'Fizika tajribalari',
        desc: 'To‘lqin interferensiyasi, optika va mexanika qonunlarini sinab ko‘ring.',
        footerTag: 'WAVE & FIELD SANDBOX',
      },
      {
        title: 'Muhandislik akademiyasi',
        desc: 'Sxemalar, mexanik bog‘lamalar va tizim arxitekturasini loyihalang.',
        footerTag: 'CIRCUIT & CAD STUDIO',
      },
      {
        title: 'Aqlli mashqlar',
        desc: 'Har bir xatoni vizual tahlil bilan tushuntiruvchi moslashuvchan masalalar.',
        footerTag: 'ADAPTIVE DIAGNOSTICS',
      },
      {
        title: 'Ta’limiy o‘yinlar',
        desc: 'Real fizika va mantiqqa asoslangan ilmiy missiyalar orqali o‘rganing.',
        footerTag: 'INTERACTIVE CHALLENGES',
      },
    ],
  },
  ru: {
    openLabel: 'Открыть',
    cards: [
      {
        title: 'Интерактивные научные лаборатории',
        desc: 'Меняйте параметры экспериментов в реальном времени и следите за результатом.',
        footerTag: '60 FPS REAL-TIME SOLVER',
      },
      {
        title: 'Визуальная математика',
        desc: 'Изучайте функции, векторы и геометрию в динамичном движении.',
        footerTag: 'PARAMETRIC ENGINE',
      },
      {
        title: 'Физические эксперименты',
        desc: 'Исследуйте интерференцию волн, оптику и механику на практике.',
        footerTag: 'WAVE & FIELD SANDBOX',
      },
      {
        title: 'Инженерная академия',
        desc: 'Проектируйте схемы, рычажные механизмы и системные архитектуры.',
        footerTag: 'CIRCUIT & CAD STUDIO',
      },
      {
        title: 'Умная практика',
        desc: 'Адаптивные задачи с наглядным разбором каждой ошибки.',
        footerTag: 'ADAPTIVE DIAGNOSTICS',
      },
      {
        title: 'Образовательные игры',
        desc: 'Проходите научные миссии на основе реальной физики и логики.',
        footerTag: 'INTERACTIVE CHALLENGES',
      },
    ],
  },
};

export function Features() {
  const [lang, setLang] = useState<Lang>('en');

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

  const data = MODULES_COPY[lang];

  const meta: {
    href: string;
    accent: 'cyan' | 'violet' | 'emerald';
    icon: React.ReactNode;
    preview: React.ReactNode;
  }[] = [
    {
      href: '/learning',
      accent: 'cyan',
      icon: <FlaskConical size={22} strokeWidth={1.9} />,
      preview: (
        <svg viewBox="0 0 320 82" width="100%" height="72" aria-hidden="true">
          <defs>
            <radialGradient id="labCoreGlow" cx="50%" cy="50%" r="48%">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#020617" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="orbitalStroke" x1="65" y1="16" x2="255" y2="66" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#7dd3fc" stopOpacity="0.85" />
              <stop offset="50%" stopColor="#38bdf8" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#a5f3fc" stopOpacity="0.85" />
            </linearGradient>
          </defs>
          <rect x="8" y="6" width="304" height="70" rx="8" fill="url(#labCoreGlow)" />
          <g stroke="rgba(148,163,184,0.1)" strokeWidth="0.8">
            <line x1="20" y1="22" x2="300" y2="22" />
            <line x1="20" y1="41" x2="300" y2="41" />
            <line x1="20" y1="60" x2="300" y2="60" />
            <line x1="80" y1="12" x2="80" y2="70" />
            <line x1="160" y1="12" x2="160" y2="70" />
            <line x1="240" y1="12" x2="240" y2="70" />
          </g>
          <ellipse cx="160" cy="41" rx="76" ry="19" stroke="url(#orbitalStroke)" strokeWidth="1.25" transform="rotate(-16 160 41)" />
          <ellipse cx="160" cy="41" rx="76" ry="19" stroke="url(#orbitalStroke)" strokeWidth="1.25" transform="rotate(16 160 41)" />
          <ellipse cx="160" cy="41" rx="44" ry="25" stroke="rgba(125,211,252,0.24)" strokeWidth="0.9" strokeDasharray="2.5 3" />
          <circle cx="160" cy="41" r="14" stroke="rgba(56,189,248,0.25)" strokeWidth="0.9" />
          <circle cx="160" cy="41" r="4.5" fill="#7dd3fc" />
          <circle cx="228" cy="23" r="3" fill="#e0f2fe" />
          <circle cx="92" cy="59" r="2.6" fill="#38bdf8" />
          <circle cx="204" cy="54" r="2.2" fill="#67e8f9" />
        </svg>
      ),
    },
    {
      href: '/learning',
      accent: 'violet',
      icon: <Shapes size={22} strokeWidth={1.9} />,
      preview: (
        <svg viewBox="0 0 320 82" width="100%" height="72" aria-hidden="true">
          <defs>
            <radialGradient id="mathGlow" cx="56%" cy="46%" r="50%">
              <stop offset="0%" stopColor="#a78bfa" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#020617" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="harmonicPath" x1="28" y1="62" x2="292" y2="20" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#818cf8" stopOpacity="0.55" />
              <stop offset="48%" stopColor="#c084fc" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#67e8f9" stopOpacity="0.85" />
            </linearGradient>
          </defs>
          <rect x="8" y="6" width="304" height="70" rx="8" fill="url(#mathGlow)" />
          <line x1="24" y1="41" x2="296" y2="41" stroke="rgba(148,163,184,0.16)" strokeWidth="0.9" />
          <line x1="160" y1="12" x2="160" y2="70" stroke="rgba(148,163,184,0.16)" strokeWidth="0.9" />
          <g stroke="rgba(148,163,184,0.22)" strokeWidth="0.9">
            <line x1="76" y1="38" x2="76" y2="44" />
            <line x1="118" y1="38" x2="118" y2="44" />
            <line x1="202" y1="38" x2="202" y2="44" />
            <line x1="244" y1="38" x2="244" y2="44" />
          </g>
          <path
            d="M32 58 C 72 56, 104 14, 160 41 C 216 68, 248 24, 288 19"
            stroke="url(#harmonicPath)"
            strokeWidth="1.9"
            fill="none"
            strokeLinecap="round"
          />
          <line x1="160" y1="41" x2="212" y2="19" stroke="rgba(216,180,254,0.68)" strokeWidth="1.2" strokeDasharray="3 2.5" />
          <polygon points="214,18 205,19 209,25" fill="#d8b4fe" />
          <circle cx="160" cy="41" r="3.5" fill="#f3e8ff" />
        </svg>
      ),
    },
    {
      href: '/learning',
      accent: 'cyan',
      icon: <Waves size={22} strokeWidth={1.9} />,
      preview: (
        <svg viewBox="0 0 320 82" width="100%" height="72" aria-hidden="true">
          <defs>
            <radialGradient id="waveFieldGlow" cx="50%" cy="50%" r="52%">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#020617" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect x="8" y="6" width="304" height="70" rx="8" fill="url(#waveFieldGlow)" />
          <g fill="none">
            <circle cx="122" cy="41" r="9" stroke="rgba(125,211,252,0.65)" strokeWidth="1.15" />
            <circle cx="122" cy="41" r="18" stroke="rgba(56,189,248,0.42)" strokeWidth="1" />
            <circle cx="122" cy="41" r="27" stroke="rgba(56,189,248,0.24)" strokeWidth="0.9" />
            <circle cx="122" cy="41" r="35" stroke="rgba(56,189,248,0.12)" strokeWidth="0.8" />

            <circle cx="198" cy="41" r="9" stroke="rgba(165,180,252,0.65)" strokeWidth="1.15" />
            <circle cx="198" cy="41" r="18" stroke="rgba(129,140,248,0.42)" strokeWidth="1" />
            <circle cx="198" cy="41" r="27" stroke="rgba(129,140,248,0.24)" strokeWidth="0.9" />
            <circle cx="198" cy="41" r="35" stroke="rgba(129,140,248,0.12)" strokeWidth="0.8" />
          </g>
          <line x1="160" y1="12" x2="160" y2="70" stroke="rgba(186,230,253,0.24)" strokeWidth="0.9" strokeDasharray="2 3" />
          <circle cx="160" cy="41" r="3.2" fill="#e0f2fe" />
          <circle cx="160" cy="24" r="2" fill="#7dd3fc" />
          <circle cx="160" cy="58" r="2" fill="#7dd3fc" />
        </svg>
      ),
    },
    {
      href: '/engineering',
      accent: 'cyan',
      icon: <Cog size={22} strokeWidth={1.9} />,
      preview: (
        <svg viewBox="0 0 320 82" width="100%" height="72" aria-hidden="true">
          <defs>
            <radialGradient id="engGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#020617" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect x="20" y="13" width="280" height="56" rx="8" fill="url(#engGlow)" stroke="rgba(148,163,184,0.14)" strokeWidth="0.9" />
          <path
            d="M38 54 L96 54 L126 26 L194 26 L224 54 L282 54"
            stroke="#7dd3fc"
            strokeWidth="1.5"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <line x1="126" y1="26" x2="160" y2="44" stroke="rgba(125,211,252,0.55)" strokeWidth="1.2" />
          <line x1="194" y1="26" x2="160" y2="44" stroke="rgba(125,211,252,0.55)" strokeWidth="1.2" />
          <circle cx="126" cy="26" r="4.5" fill="#081122" stroke="#38bdf8" strokeWidth="1.4" />
          <circle cx="194" cy="26" r="4.5" fill="#081122" stroke="#38bdf8" strokeWidth="1.4" />
          <circle cx="160" cy="44" r="3.5" fill="#bae6fd" />
          <rect x="74" y="49" width="12" height="10" rx="2" fill="#081122" stroke="#38bdf8" strokeWidth="1.1" />
          <rect x="234" y="49" width="12" height="10" rx="2" fill="#081122" stroke="#38bdf8" strokeWidth="1.1" />
        </svg>
      ),
    },
    {
      href: '/learning',
      accent: 'emerald',
      icon: <Brain size={22} strokeWidth={1.9} />,
      preview: (
        <svg viewBox="0 0 320 82" width="100%" height="72" aria-hidden="true">
          <defs>
            <radialGradient id="diagGlow" cx="55%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#34d399" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#020617" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect x="8" y="6" width="304" height="70" rx="8" fill="url(#diagGlow)" />
          <g stroke="rgba(110,231,183,0.28)" strokeWidth="1">
            <line x1="72" y1="23" x2="156" y2="28" />
            <line x1="72" y1="23" x2="156" y2="54" />
            <line x1="72" y1="59" x2="156" y2="28" />
            <line x1="72" y1="59" x2="156" y2="54" />
            <line x1="156" y1="28" x2="244" y2="41" />
            <line x1="156" y1="54" x2="244" y2="41" />
          </g>
          <circle cx="72" cy="23" r="3.5" fill="#34d399" />
          <circle cx="72" cy="59" r="3.5" fill="#34d399" />
          <circle cx="156" cy="28" r="4" fill="#6ee7b7" />
          <circle cx="156" cy="54" r="4" fill="#6ee7b7" />
          <circle cx="244" cy="41" r="8.5" stroke="rgba(110,231,183,0.35)" strokeWidth="1" fill="rgba(16,185,129,0.14)" />
          <circle cx="244" cy="41" r="3.8" fill="#a7f3d0" />
        </svg>
      ),
    },
    {
      href: '/learning',
      accent: 'violet',
      icon: <Gamepad2 size={22} strokeWidth={1.9} />,
      preview: (
        <svg viewBox="0 0 320 82" width="100%" height="72" aria-hidden="true">
          <defs>
            <radialGradient id="gameGlow" cx="55%" cy="45%" r="52%">
              <stop offset="0%" stopColor="#c084fc" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#020617" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect x="8" y="6" width="304" height="70" rx="8" fill="url(#gameGlow)" />
          <line x1="36" y1="62" x2="284" y2="62" stroke="rgba(148,163,184,0.22)" strokeWidth="1" />
          <path
            d="M52 60 Q 158 10 256 44"
            stroke="#d8b4fe"
            strokeWidth="1.65"
            strokeDasharray="4 3.5"
            fill="none"
          />
          <path
            d="M52 60 Q 158 10 256 44"
            stroke="rgba(192,132,252,0.22)"
            strokeWidth="5"
            fill="none"
          />
          <circle cx="116" cy="30" r="2.8" fill="#e879f9" />
          <circle cx="174" cy="23" r="3.2" fill="#f472b6" />
          <circle cx="256" cy="44" r="8" stroke="#e879f9" strokeWidth="1" fill="rgba(217,70,239,0.16)" />
          <circle cx="256" cy="44" r="2.8" fill="#fae8ff" />
        </svg>
      ),
    },
  ];

  const cards = data.cards.map((c, i) => ({
    ...c,
    ...meta[i],
  }));

  return (
    <section className="vs-mods-section">
      <style>{`
        .vs-mods-section {
          position: relative;
          padding: 40px 20px 76px;
          max-width: 1220px;
          margin: 0 auto;
        }
        .vs-mods-section::before {
          content: '';
          position: absolute;
          inset: -24px -16px;
          border-radius: 28px;
          background:
            radial-gradient(circle at 18% 22%, rgba(56, 189, 248, 0.08), transparent 45%),
            radial-gradient(circle at 82% 72%, rgba(139, 92, 246, 0.08), transparent 48%),
            linear-gradient(to right, rgba(148, 163, 184, 0.04) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(148, 163, 184, 0.04) 1px, transparent 1px);
          background-size: 100% 100%, 100% 100%, 36px 36px, 36px 36px;
          pointer-events: none;
          z-index: 0;
        }
        .vs-mods-grid {
          position: relative;
          z-index: 1;
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 16px;
        }
        .vs-mod-card {
          border-radius: 16px;
          border: 1px solid rgba(148, 163, 184, 0.16);
          background: linear-gradient(180deg, rgba(10, 18, 35, 0.88) 0%, rgba(5, 10, 21, 0.92) 100%);
          backdrop-filter: blur(8px);
          padding: 15px 18px 13px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          gap: 12px;
          transition: border-color 0.22s ease, transform 0.22s ease, box-shadow 0.22s ease;
        }
        .vs-mod-card:hover {
          border-color: rgba(125, 211, 252, 0.42);
          transform: translateY(-3px);
          box-shadow: 0 14px 32px -12px rgba(14, 165, 233, 0.22);
        }
        .vs-mod-icon-box {
          width: 38px;
          height: 38px;
          border-radius: 10px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border: 1px solid rgba(148, 163, 184, 0.2);
          background: rgba(15, 23, 42, 0.78);
        }
        .vs-mod-icon-box.accent-cyan {
          color: #38bdf8;
          border-color: rgba(56, 189, 248, 0.32);
        }
        .vs-mod-icon-box.accent-violet {
          color: #a78bfa;
          border-color: rgba(167, 139, 250, 0.32);
        }
        .vs-mod-icon-box.accent-emerald {
          color: #34d399;
          border-color: rgba(52, 211, 153, 0.32);
        }
        .vs-mod-preview {
          border-radius: 11px;
          border: 1px solid rgba(148, 163, 184, 0.14);
          background: radial-gradient(circle at 50% 50%, rgba(15, 23, 42, 0.85), rgba(3, 7, 15, 0.92));
          padding: 4px 8px;
        }
        .vs-mod-title {
          font-size: 17px;
          font-weight: 700;
          color: #ffffff;
          margin: 0 0 5px;
          line-height: 1.3;
        }
        .vs-mod-desc {
          font-size: 13.5px;
          line-height: 1.48;
          color: rgba(148, 163, 184, 0.92);
          margin: 0;
        }
        .vs-mod-footer {
          padding-top: 10px;
          border-top: 1px solid rgba(148, 163, 184, 0.12);
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
        }
        .vs-mod-subtag {
          font-size: 10.5px;
          letter-spacing: 0.08em;
          color: rgba(148, 163, 184, 0.74);
          text-transform: uppercase;
        }
        .vs-open-link {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
          font-size: 13.5px;
          font-weight: 600;
          letter-spacing: -0.005em;
          text-decoration: none;
          transition: gap 0.18s ease, opacity 0.18s ease;
        }
        .vs-open-link:hover {
          gap: 7px;
          opacity: 0.92;
        }
        .vs-open-link.accent-cyan {
          color: #38bdf8;
        }
        .vs-open-link.accent-violet {
          color: #a78bfa;
        }
        .vs-open-link.accent-emerald {
          color: #34d399;
        }
        @media (max-width: 980px) {
          .vs-mods-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }
        @media (max-width: 600px) {
          .vs-mods-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <div className="vs-mods-grid">
        {cards.map((card) => (
          <article key={card.title} className="vs-mod-card">
            <div>
              <div style={{ marginBottom: 10 }}>
                <span className={`vs-mod-icon-box accent-${card.accent}`}>{card.icon}</span>
              </div>

              <div className="vs-mod-preview">{card.preview}</div>

              <div style={{ marginTop: 12 }}>
                <h3 className="vs-mod-title">{card.title}</h3>
                <p className="vs-mod-desc">{card.desc}</p>
              </div>
            </div>

            <div className="vs-mod-footer">
              <span className="vs-mod-subtag">{card.footerTag}</span>
              <Link href={card.href} className={`vs-open-link accent-${card.accent}`}>
                <span>{data.openLabel}</span>
                <ArrowRight size={14} strokeWidth={2.2} />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}