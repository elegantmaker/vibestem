'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Calendar,
  Award,
  CheckCircle2,
  BookOpen,
  Target,
  Activity,
  Flame,
  Compass,
  Play,
  ArrowUpRight,
  RefreshCw,
  AlertCircle,
  X,
  Globe,
  Settings,
  ShieldCheck,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useLanguage } from '@/contexts/LanguageContext';
import type { LearningActivity, Subject, SupportedLanguage } from '@/types';

interface TooltipState {
  index: number;
  x: number;
  y: number;
}

const DASHBOARD_COPY: Record<
  SupportedLanguage,
  {
    pageTitle: string;
    tierLabel: string;
    settingsLabel: string;
    kpis: {
      completedLessons: string;
      completedLessonsSub: string;
      loggedSessions: string;
      loggedSessionsSub: string;
      activeDaysWeek: string;
      activeDaysWeekSub: string;
    };
    charts: {
      accuracyTitle: string;
      accuracySub: string;
      accuracyPeriod: string;
      accuracyFormulaNote: string;
      accuracyUnavailable: string;
      weeklyTitle: string;
      weeklySub: string;
      weeklyTotalLabel: string;
      streakLabel: string;
      dayGoalLabel: string;
      days: string[];
      sessionsUnit: string;
      goalMet: string;
      goalPending: string;
    };
    continueLearning: {
      sectionTitle: string;
      sectionSub: string;
      badgeInProgress: string;
      badgeReady: string;
      subjectFallback: string;
      incompleteLessonTitle: string;
      incompleteLessonDesc: string;
      emptyTitle: string;
      emptyDesc: string;
      resumeAction: string;
      startAction: string;
    };
    exploreStem: {
      sectionTitle: string;
      sectionSub: string;
      openLabel: string;
      items: {
        id: string;
        discipline: string;
        title: string;
        description: string;
        href: string;
        motif: 'orbit' | 'wave' | 'grid';
      }[];
    };
    recommendedPractice: {
      sectionTitle: string;
      sectionSub: string;
      fallbackTitle: string;
      fallbackDesc: string;
      practiceAction: string;
      basedOnPrefix: string;
      sessionsCountSuffix: string;
    };
    states: {
      loading: string;
      errorTitle: string;
      errorDesc: string;
      retry: string;
    };
    modals: {
      settingsTitle: string;
      settingsSub: string;
      languageLabel: string;
      regionLabel: string;
      regionAuto: string;
      done: string;
      tierTitle: string;
      tierSub: string;
      tiers: { code: string; name: string; criteria: string; current?: boolean }[];
    };
  }
> = {
  en: {
    pageTitle: 'Dashboard',
    tierLabel: 'TIER 1 · CADET',
    settingsLabel: 'Settings',
    kpis: {
      completedLessons: 'Completed Lessons',
      completedLessonsSub: 'Verified completed lesson records',
      loggedSessions: 'Logged Learning Activities',
      loggedSessionsSub: 'Recorded lessons, practice, labs & games',
      activeDaysWeek: 'Active Days (Last 7d)',
      activeDaysWeekSub: 'Days with at least one recorded activity',
    },
    charts: {
      accuracyTitle: 'Accuracy Trajectory',
      accuracySub: 'Precision trend across graded attempts',
      accuracyPeriod: 'Last 7 days',
      accuracyFormulaNote:
        'Calculated as (graded correct responses ÷ total graded attempts) × 100. Score/accuracy fields are not yet recorded in your activity log.',
      accuracyUnavailable:
        'No graded accuracy scores are recorded in your learning activity history yet. Complete graded assessments once available to populate this trajectory.',
      weeklyTitle: 'Weekly Activity',
      weeklySub: 'Recorded learning events per day over the past 7 days',
      weeklyTotalLabel: '7-day total',
      streakLabel: 'Day Streak',
      dayGoalLabel: 'Target: 2 activities/day',
      days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      sessionsUnit: 'activities',
      goalMet: 'Daily target met',
      goalPending: 'Below daily target',
    },
    continueLearning: {
      sectionTitle: 'Continue Learning',
      sectionSub: 'Pick up where you left off in your coursework',
      badgeInProgress: 'In Progress',
      badgeReady: 'Curriculum Ready',
      subjectFallback: 'Core STEM',
      incompleteLessonTitle: 'Unfinished Lesson Session',
      incompleteLessonDesc:
        'You have an incomplete lesson activity on record. Resume your study path to mark it complete.',
      emptyTitle: 'No unfinished lesson in progress',
      emptyDesc:
        'You do not currently have an incomplete lesson recorded. Open the learning hub to begin a lesson.',
      resumeAction: 'Continue Learning',
      startAction: 'Open Learning',
    },
    exploreStem: {
      sectionTitle: 'Explore STEM',
      sectionSub: 'Core disciplines across mathematics, physics, and interactive labs',
      openLabel: 'Open Section',
      items: [
        {
          id: 'math-physics-courses',
          discipline: 'MATHEMATICS & PHYSICS',
          title: 'Structured Concept Modules',
          description: 'Explore foundational STEM lessons organized by subject and topic.',
          href: '/app/learning',
          motif: 'orbit',
        },
        {
          id: 'problem-sets',
          discipline: 'QUANTITATIVE PRACTICE',
          title: 'Targeted Problem Sets',
          description: 'Build analytical speed and accuracy with focused question practice.',
          href: '/app/practice',
          motif: 'wave',
        },
        {
          id: 'interactive-labs',
          discipline: 'ENGINEERING & SIMULATION',
          title: 'Interactive Games & Labs',
          description: 'Test spatial, logical, and scientific reasoning in hands-on modules.',
          href: '/app/games',
          motif: 'grid',
        },
      ],
    },
    recommendedPractice: {
      sectionTitle: 'Recommended Practice',
      sectionSub: 'Focused practice suggestions grounded in your activity history',
      fallbackTitle: 'Practice history not yet available',
      fallbackDesc:
        'Personalized topic recommendations require recorded practice or subject activity. Once you log sessions, priorities will appear here.',
      practiceAction: 'Go to Practice',
      basedOnPrefix: 'Recorded activity:',
      sessionsCountSuffix: 'logged entries',
    },
    states: {
      loading: 'Loading your dashboard telemetry...',
      errorTitle: 'Unable to load dashboard records',
      errorDesc: 'There was an issue retrieving your learning records from the database.',
      retry: 'Retry',
    },
    modals: {
      settingsTitle: 'Workspace Settings',
      settingsSub: 'Language and regional date formatting preferences',
      languageLabel: 'Interface Language',
      regionLabel: 'Date Display Region',
      regionAuto: 'Automatic (Browser / System)',
      done: 'Done',
      tierTitle: 'Rank Progression',
      tierSub: 'Current standing based on consistent study habits',
      tiers: [
        { code: 'TIER 1', name: 'Cadet', criteria: 'Foundational onboarding rank', current: true },
        { code: 'TIER 2', name: 'Observer', criteria: 'Consistent weekly lesson & practice completion' },
        { code: 'TIER 3', name: 'Investigator', criteria: 'Sustained multi-week study streak across subjects' },
        { code: 'TIER 4', name: 'Fellow', criteria: 'High mastery across core STEM modules' },
      ],
    },
  },
  uz: {
    pageTitle: 'Boshqaruv paneli',
    tierLabel: '1-DARAJA · KADET',
    settingsLabel: 'Sozlamalar',
    kpis: {
      completedLessons: 'Tugallangan darslar',
      completedLessonsSub: 'Yakunlangan dars yozuvlari',
      loggedSessions: 'Qayd etilgan faolliklar',
      loggedSessionsSub: 'Dars, mashq, tajriba va o‘yin yozuvlari',
      activeDaysWeek: 'Faol kunlar (oxirgi 7 kun)',
      activeDaysWeekSub: 'Kamida bitta faollik qayd etilgan kunlar',
    },
    charts: {
      accuracyTitle: 'Aniqlik dinamikasi',
      accuracySub: 'Baholangan urinishlar bo‘yicha aniqlik ko‘rsatkichi',
      accuracyPeriod: 'Oxirgi 7 kun',
      accuracyFormulaNote:
        'Aniqlik (to‘g‘ri javoblar ÷ jami baholangan urinishlar) × 100 formulasi bo‘yicha hisoblanadi. Faollik jadvalida hali ball/aniqlik ustuni yuritilmayapti.',
      accuracyUnavailable:
        'Sizning o‘quv tarixingizda hali baholangan aniqlik ko‘rsatkichlari qayd etilmagan. Ma’lumot paydo bo‘lgach, grafik shu yerda ko‘rinadi.',
      weeklyTitle: 'Haftalik faollik',
      weeklySub: 'Oxirgi 7 kundagi kunlik o‘quv faolliklari soni',
      weeklyTotalLabel: '7 kunlik jami',
      streakLabel: 'Kunlik seriya',
      dayGoalLabel: 'Maqsad: kuniga 2 ta faollik',
      days: ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya'],
      sessionsUnit: 'ta faollik',
      goalMet: 'Kunlik maqsad bajarildi',
      goalPending: 'Kunlik maqsadga yetilmagan',
    },
    continueLearning: {
      sectionTitle: 'O‘qishni davom ettirish',
      sectionSub: 'To‘xtagan joyingizdan o‘rganishni davom ettiring',
      badgeInProgress: 'Jarayonda',
      badgeReady: 'Bo‘lim tayyor',
      subjectFallback: 'Asosiy STEM',
      incompleteLessonTitle: 'Yakunlanmagan dars mashg‘uloti',
      incompleteLessonDesc:
        'Sizda hali yakunlanmagan dars faolligi mavjud. Uni to‘liq yakunlash uchun davom ettiring.',
      emptyTitle: 'Hozircha tugallanmagan dars yo‘q',
      emptyDesc:
        'Sizda tugallanmagan dars yozuvi topilmadi. Yangi mavzuni boshlash uchun o‘quv bo‘limiga o‘ting.',
      resumeAction: 'Davom ettirish',
      startAction: 'O‘quv bo‘limi',
    },
    exploreStem: {
      sectionTitle: 'STEM yo‘nalishlarini kashf eting',
      sectionSub: 'Matematika, fizika va interaktiv mashg‘ulot bo‘limlari',
      openLabel: 'Bo‘limni ochish',
      items: [
        {
          id: 'math-physics-courses',
          discipline: 'MATEMATIKA VA FIZIKA',
          title: 'Tizimli o‘quv modullari',
          description: 'Fanlar va mavzular kesimida tuzilgan asosiy STEM darslari.',
          href: '/app/learning',
          motif: 'orbit',
        },
        {
          id: 'problem-sets',
          discipline: 'AMALIY MASHQLAR',
          title: 'Maqsadli masala to‘plamlari',
          description: 'Tahliliy fikrlash va yechish tezligini oshirish uchun amaliy mashqlar.',
          href: '/app/practice',
          motif: 'wave',
        },
        {
          id: 'interactive-labs',
          discipline: 'MUHANDISLIK VA LABORATORIYA',
          title: 'Interaktiv o‘yinlar va lab',
          description: 'Mantiqiy va ilmiy fikrlashni amaliy modullarda sinab ko‘ring.',
          href: '/app/games',
          motif: 'grid',
        },
      ],
    },
    recommendedPractice: {
      sectionTitle: 'Tavsiya etilgan mashqlar',
      sectionSub: 'Faollik tarixingiz asosida amaliy tavsiyalar',
      fallbackTitle: 'Mashq tarixi hali mavjud emas',
      fallbackDesc:
        'Shaxsiylashtirilgan tavsiyalar uchun amaliyot yoki fan bo‘yicha yozuvlar kerak. Mashg‘ulotlar qayd etilgach, tavsiyalar shu yerda chiqadi.',
      practiceAction: 'Mashqlarga o‘tish',
      basedOnPrefix: 'Qayd etilgan faollik:',
      sessionsCountSuffix: 'ta yozuv',
    },
    states: {
      loading: 'Boshqaruv paneli ma’lumotlari yuklanmoqda...',
      errorTitle: 'Ma’lumotlarni yuklab bo‘lmadi',
      errorDesc: 'Ma’lumotlar bazasidan o‘quv yozuvlarini olishda xatolik yuz berdi.',
      retry: 'Qayta urinish',
    },
    modals: {
      settingsTitle: 'Ish maydoni sozlamalari',
      settingsSub: 'Interfeys tili va mintaqaviy sana formatini sozlash',
      languageLabel: 'Interfeys tili',
      regionLabel: 'Sana mintaqasi',
      regionAuto: 'Avtomatik (Brauzer / Tizim)',
      done: 'Tayyor',
      tierTitle: 'Daraja tizimi',
      tierSub: 'Muntazam o‘qish odatiga asoslangan joriy bosqich',
      tiers: [
        { code: '1-DARAJA', name: 'Kadet', criteria: 'Boshlang‘ich kirish darajasi', current: true },
        { code: '2-DARAJA', name: 'Kuzatuvchi', criteria: 'Haftalik dars va mashqlarni muntazam bajarish' },
        { code: '3-DARAJA', name: 'Tadqiqotchi', criteria: 'Bir necha hafta davomida uzluksiz faollik' },
        { code: '4-DARAJA', name: 'Yetakchi ishtirokchi', criteria: 'Asosiy STEM modullarida yuqori natija' },
      ],
    },
  },
  ru: {
    pageTitle: 'Панель управления',
    tierLabel: 'УРОВЕНЬ 1 · КАДЕТ',
    settingsLabel: 'Настройки',
    kpis: {
      completedLessons: 'Завершённые уроки',
      completedLessonsSub: 'Подтверждённые завершённые уроки',
      loggedSessions: 'Зафиксированные активности',
      loggedSessionsSub: 'Записи уроков, практики, опытов и игр',
      activeDaysWeek: 'Активные дни (за 7 дн.)',
      activeDaysWeekSub: 'Дни с хотя бы одной зафиксированной активностью',
    },
    charts: {
      accuracyTitle: 'Динамика точности',
      accuracySub: 'Тренд точности по проверенным попыткам',
      accuracyPeriod: 'Последние 7 дней',
      accuracyFormulaNote:
        'Рассчитывается как (верные ответы ÷ всего проверенных попыток) × 100. Поля оценки или точности пока не хранятся в журнале активности.',
      accuracyUnavailable:
        'В вашей истории активности пока нет сохранённых оценок точности. График появится, когда появятся данные проверки.',
      weeklyTitle: 'Недельная активность',
      weeklySub: 'Число зафиксированных учебных событий по дням за 7 дней',
      weeklyTotalLabel: 'Итого за 7 дней',
      streakLabel: 'Серия дней',
      dayGoalLabel: 'Цель: 2 активности/день',
      days: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'],
      sessionsUnit: 'активностей',
      goalMet: 'Дневная цель выполнена',
      goalPending: 'Ниже дневной цели',
    },
    continueLearning: {
      sectionTitle: 'Продолжить обучение',
      sectionSub: 'Вернитесь к изучению с того места, где остановились',
      badgeInProgress: 'В процессе',
      badgeReady: 'Раздел доступен',
      subjectFallback: 'Базовый STEM',
      incompleteLessonTitle: 'Незавершённый урок',
      incompleteLessonDesc:
        'У вас есть незавершённая запись урока. Продолжите занятие, чтобы отметить его завершённым.',
      emptyTitle: 'Нет незавершённых уроков',
      emptyDesc:
        'Сейчас нет записей о незавершённом уроке. Перейдите в раздел обучения, чтобы начать урок.',
      resumeAction: 'Продолжить обучение',
      startAction: 'Открыть обучение',
    },
    exploreStem: {
      sectionTitle: 'Изучайте STEM',
      sectionSub: 'Ключевые направления математики, физики и интерактивных заданий',
      openLabel: 'Открыть раздел',
      items: [
        {
          id: 'math-physics-courses',
          discipline: 'МАТЕМАТИКА И ФИЗИКА',
          title: 'Структурированные курсы',
          description: 'Изучайте темы по предметам в последовательных учебных модулях.',
          href: '/app/learning',
          motif: 'orbit',
        },
        {
          id: 'problem-sets',
          discipline: 'ПРАКТИЧЕСКАЯ РАБОТА',
          title: 'Тематическая практика',
          description: 'Закрепляйте навыки решения задач и повышайте уверенность.',
          href: '/app/practice',
          motif: 'wave',
        },
        {
          id: 'interactive-labs',
          discipline: 'ИНЖЕНЕРИЯ И ИГРЫ',
          title: 'Игры и лаборатории',
          description: 'Тренируйте логику и научное мышление в интерактивных модулях.',
          href: '/app/games',
          motif: 'grid',
        },
      ],
    },
    recommendedPractice: {
      sectionTitle: 'Рекомендуемая практика',
      sectionSub: 'Предложения по практике на основе вашей истории активности',
      fallbackTitle: 'История практики пока недоступна',
      fallbackDesc:
        'Для персональных рекомендаций нужны записи практики или активности по предметам. Они появятся после сохранения занятий.',
      practiceAction: 'Перейти к практике',
      basedOnPrefix: 'Зафиксированная активность:',
      sessionsCountSuffix: 'записей',
    },
    states: {
      loading: 'Загрузка данных панели управления...',
      errorTitle: 'Не удалось загрузить данные',
      errorDesc: 'Произошла ошибка при получении записей обучения из базы данных.',
      retry: 'Повторить',
    },
    modals: {
      settingsTitle: 'Настройки рабочего пространства',
      settingsSub: 'Язык интерфейса и региональный формат даты',
      languageLabel: 'Язык интерфейса',
      regionLabel: 'Регион формата даты',
      regionAuto: 'Автоматически (браузер / система)',
      done: 'Готово',
      tierTitle: 'Система уровней',
      tierSub: 'Текущий статус на основе регулярности занятий',
      tiers: [
        { code: 'УРОВЕНЬ 1', name: 'Кадет', criteria: 'Базовый уровень входа', current: true },
        { code: 'УРОВЕНЬ 2', name: 'Наблюдатель', criteria: 'Регулярное прохождение уроков и практики' },
        { code: 'УРОВЕНЬ 3', name: 'Исследователь', criteria: 'Непрерывная серия занятий по предметам' },
        { code: 'УРОВЕНЬ 4', name: 'Старший участник', criteria: 'Уверенные результаты по ключевым модулям STEM' },
      ],
    },
  },
};

function isMissingTableError(error: { code?: string; message?: string } | null | undefined): boolean {
  if (!error) return false;
  if (error.code === 'PGRST205' || error.code === '42P01') return true;
  const msg = (error.message ?? '').toLowerCase();
  return msg.includes('schema cache') || msg.includes('does not exist');
}

function getSubjectName(subject: Subject | undefined, lang: SupportedLanguage, fallback: string): string {
  if (!subject) return fallback;
  if (lang === 'uz') return subject.name_uz || subject.name_en || fallback;
  if (lang === 'ru') return subject.name_ru || subject.name_en || fallback;
  return subject.name_en || fallback;
}

function toLocalDayKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function computeStreakDays(activities: LearningActivity[]): number {
  if (!activities.length) return 0;
  const activeDaySet = new Set<string>();
  for (const act of activities) {
    const parsed = new Date(act.occurred_at);
    if (!Number.isNaN(parsed.getTime())) {
      activeDaySet.add(toLocalDayKey(parsed));
    }
  }
  if (!activeDaySet.size) return 0;

  let streak = 0;
  const cursor = new Date();
  cursor.setHours(0, 0, 0, 0);

  if (!activeDaySet.has(toLocalDayKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
    if (!activeDaySet.has(toLocalDayKey(cursor))) {
      return 0;
    }
  }

  while (activeDaySet.has(toLocalDayKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

function StemMotif({ motif }: { motif: 'orbit' | 'wave' | 'grid' }) {
  if (motif === 'orbit') {
    return (
      <svg
        width="68"
        height="44"
        viewBox="0 0 68 44"
        fill="none"
        aria-hidden="true"
        className="shrink-0 text-sky-300/75"
      >
        <ellipse cx="34" cy="22" rx="26" ry="11" stroke="currentColor" strokeWidth="1.2" strokeDasharray="3 3" />
        <ellipse
          cx="34"
          cy="22"
          rx="26"
          ry="11"
          transform="rotate(-28 34 22)"
          stroke="#a78bfa"
          strokeOpacity="0.65"
          strokeWidth="1.2"
        />
        <circle cx="34" cy="22" r="4" fill="#2dd4bf" fillOpacity="0.85" />
        <circle cx="55" cy="14" r="2.5" fill="#c084fc" />
      </svg>
    );
  }

  if (motif === 'wave') {
    return (
      <svg
        width="68"
        height="44"
        viewBox="0 0 68 44"
        fill="none"
        aria-hidden="true"
        className="shrink-0 text-teal-300/80"
      >
        <line x1="6" y1="22" x2="62" y2="22" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1" />
        <path
          d="M6 22 C 15 6, 23 6, 34 22 C 45 38, 53 38, 62 22"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <circle cx="34" cy="22" r="3" fill="#38bdf8" />
      </svg>
    );
  }

  return (
    <svg
      width="68"
      height="44"
      viewBox="0 0 68 44"
      fill="none"
      aria-hidden="true"
      className="shrink-0 text-purple-300/75"
    >
      <polygon points="34,5 52,15 52,29 34,39 16,29 16,15" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="34" cy="22" r="6" stroke="#2dd4bf" strokeWidth="1.2" />
      <line x1="34" y1="5" x2="34" y2="16" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1" />
      <line x1="34" y1="28" x2="34" y2="39" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1" />
    </svg>
  );
}

export default function DashboardPage() {
  const { language, setLanguage } = useLanguage();
  const copy = DASHBOARD_COPY[language] ?? DASHBOARD_COPY.en;

  const [activities, setActivities] = useState<LearningActivity[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [rankOpen, setRankOpen] = useState(false);
  const [dateLocale, setDateLocale] = useState<string>('auto');
  const [hoveredBar, setHoveredBar] = useState<TooltipState | null>(null);

  const loadDashboardData = useCallback(async () => {
    setLoading(true);
    setErrorMessage(null);

    try {
      const supabase = createClient();
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) {
        throw new Error(authError.message);
      }

      const subjectsRes = await supabase.from('subjects').select('*').order('name_en', { ascending: true });
      if (subjectsRes.error && !isMissingTableError(subjectsRes.error)) {
        throw new Error(subjectsRes.error.message);
      }
      setSubjects(isMissingTableError(subjectsRes.error) ? [] : ((subjectsRes.data as Subject[]) ?? []));

      if (!user) {
        setActivities([]);
        setLoading(false);
        return;
      }

      const activitiesRes = await supabase
        .from('learning_activities')
        .select('*')
        .eq('student_id', user.id)
        .order('occurred_at', { ascending: false });

      if (activitiesRes.error && !isMissingTableError(activitiesRes.error)) {
        throw new Error(activitiesRes.error.message);
      }

      setActivities(
        isMissingTableError(activitiesRes.error) ? [] : ((activitiesRes.data as LearningActivity[]) ?? [])
      );
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : copy.states.errorDesc);
    } finally {
      setLoading(false);
    }
  }, [copy.states.errorDesc]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const subjectById = useMemo(() => {
    const map = new Map<string, Subject>();
    for (const sub of subjects) {
      map.set(sub.id, sub);
    }
    return map;
  }, [subjects]);

  const formattedDate = useMemo(() => {
    const now = new Date();
    const localeMap: Record<string, string | undefined> = {
      auto: undefined,
      'en-US': 'en-US',
      'en-GB': 'en-GB',
      'uz-UZ': 'uz-UZ',
      'ru-RU': 'ru-RU',
    };
    try {
      return new Intl.DateTimeFormat(localeMap[dateLocale], {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      }).format(now);
    } catch {
      return now.toDateString();
    }
  }, [dateLocale]);

  const statsSummary = useMemo(() => {
    const completedLessons = activities.filter(
      (a) => a.activity_type === 'lesson' && a.completed
    ).length;

    const totalLogged = activities.length;
    const streakDays = computeStreakDays(activities);

    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - (6 - i));
      const key = toLocalDayKey(d);
      const weekdayShort = new Intl.DateTimeFormat(
        dateLocale === 'auto' ? undefined : dateLocale,
        { weekday: 'short' }
      ).format(d);
      return { key, weekdayShort, count: 0 };
    });

    const dayIndexByKey = new Map(last7Days.map((item, idx) => [item.key, idx]));

    for (const act of activities) {
      const parsed = new Date(act.occurred_at);
      if (Number.isNaN(parsed.getTime())) continue;
      const idx = dayIndexByKey.get(toLocalDayKey(parsed));
      if (idx !== undefined) {
        last7Days[idx].count += 1;
      }
    }

    const activeDaysLast7 = last7Days.filter((d) => d.count > 0).length;
    const weeklyTotalCount = last7Days.reduce((sum, d) => sum + d.count, 0);

    return {
      completedLessons,
      totalLogged,
      streakDays,
      activeDaysLast7,
      weeklyTotalCount,
      last7Days,
    };
  }, [activities, dateLocale]);

  const unfinishedLesson = useMemo(() => {
    return (
      activities.find((a) => a.activity_type === 'lesson' && !a.completed) ?? null
    );
  }, [activities]);

  const practiceRecommendations = useMemo(() => {
    if (!activities.length) return [];

    const countBySubject = new Map<string, number>();
    for (const act of activities) {
      if (act.subject_id) {
        countBySubject.set(act.subject_id, (countBySubject.get(act.subject_id) ?? 0) + 1);
      }
    }

    return Array.from(countBySubject.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([subjectId, count]) => ({
        id: subjectId,
        title: getSubjectName(
          subjectById.get(subjectId),
          language,
          copy.continueLearning.subjectFallback
        ),
        count,
        href: '/app/practice',
      }));
  }, [activities, subjectById, language, copy.continueLearning.subjectFallback]);

  const dailyGoalThreshold = 2;
  const maxBarCount = useMemo(() => {
    return Math.max(...statsSummary.last7Days.map((d) => d.count), dailyGoalThreshold);
  }, [statsSummary.last7Days]);

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 pb-10 text-slate-50">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-700/70 bg-[#081022]/90 px-5 py-4 shadow-lg">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-[26px]">
            {copy.pageTitle}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setRankOpen(true)}
            className="inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-500/10 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-sky-200 transition hover:border-sky-300/60 hover:bg-sky-500/20 focus:outline-none focus:ring-2 focus:ring-sky-400"
          >
            <Award size={14} className="text-teal-300" aria-hidden="true" />
            <span>{copy.tierLabel}</span>
          </button>

          <div className="inline-flex items-center gap-2 rounded-full border border-slate-700/80 bg-[#0d1830] px-3.5 py-1.5 text-xs font-medium text-slate-200">
            <Calendar size={14} className="text-violet-300" aria-hidden="true" />
            <span>{formattedDate}</span>
          </div>

          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            className="inline-flex items-center gap-2 rounded-full border border-slate-700/80 bg-[#0d1830] px-3.5 py-1.5 text-xs font-semibold text-slate-100 transition hover:border-teal-300/50 hover:bg-[#132242] focus:outline-none focus:ring-2 focus:ring-teal-300"
          >
            <Settings size={14} className="text-teal-300" aria-hidden="true" />
            <span>{copy.settingsLabel}</span>
          </button>
        </div>
      </header>

      {loading ? (
        <section
          aria-live="polite"
          className="grid grid-cols-1 gap-4 md:grid-cols-3"
        >
          {[0, 1, 2].map((skeleton) => (
            <div
              key={skeleton}
              className="h-32 animate-pulse rounded-2xl border border-slate-800 bg-[#091226]/80 p-5"
            >
              <div className="h-3.5 w-28 rounded bg-slate-700/70" />
              <div className="mt-4 h-8 w-16 rounded bg-slate-700/60" />
              <div className="mt-3 h-3 w-40 rounded bg-slate-800" />
            </div>
          ))}
          <div className="col-span-full rounded-2xl border border-slate-800 bg-[#091226]/80 p-5 text-sm text-slate-300">
            {copy.states.loading}
          </div>
        </section>
      ) : errorMessage ? (
        <section
          role="alert"
          className="rounded-2xl border border-rose-400/35 bg-[#160d1d]/90 p-6"
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 shrink-0 text-rose-300" size={20} aria-hidden="true" />
              <div>
                <h2 className="text-base font-semibold text-white">{copy.states.errorTitle}</h2>
                <p className="mt-1 text-sm text-slate-300">{copy.states.errorDesc}</p>
                <p className="mt-1 text-xs text-rose-200/80">{errorMessage}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={loadDashboardData}
              className="inline-flex items-center gap-2 rounded-xl bg-sky-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-300"
            >
              <RefreshCw size={15} aria-hidden="true" />
              <span>{copy.states.retry}</span>
            </button>
          </div>
        </section>
      ) : (
        <>
          <section
            aria-label="Key learning metrics"
            className="grid grid-cols-1 gap-4 md:grid-cols-3"
          >
            <article className="rounded-2xl border border-slate-700/75 bg-[#091226]/90 p-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-medium text-slate-300">
                  {copy.kpis.completedLessons}
                </h2>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-teal-400/30 bg-teal-400/10 text-teal-300">
                  <CheckCircle2 size={18} aria-hidden="true" />
                </span>
              </div>
              <p className="mt-3 text-3xl font-bold tracking-tight text-white tabular-nums">
                {statsSummary.completedLessons}
              </p>
              <p className="mt-1.5 text-xs text-slate-400">
                {copy.kpis.completedLessonsSub}
              </p>
            </article>

            <article className="rounded-2xl border border-slate-700/75 bg-[#091226]/90 p-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-medium text-slate-300">
                  {copy.kpis.loggedSessions}
                </h2>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-sky-400/30 bg-sky-500/10 text-sky-300">
                  <Activity size={18} aria-hidden="true" />
                </span>
              </div>
              <p className="mt-3 text-3xl font-bold tracking-tight text-white tabular-nums">
                {statsSummary.totalLogged}
              </p>
              <p className="mt-1.5 text-xs text-slate-400">
                {copy.kpis.loggedSessionsSub}
              </p>
            </article>

            <article className="rounded-2xl border border-slate-700/75 bg-[#091226]/90 p-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-medium text-slate-300">
                  {copy.kpis.activeDaysWeek}
                </h2>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-violet-400/30 bg-violet-500/10 text-violet-300">
                  <Flame size={18} aria-hidden="true" />
                </span>
              </div>
              <p className="mt-3 text-3xl font-bold tracking-tight text-white tabular-nums">
                {statsSummary.activeDaysLast7} / 7
              </p>
              <p className="mt-1.5 text-xs text-teal-300">
                {copy.kpis.activeDaysWeekSub}
              </p>
            </article>
          </section>

          <section
            aria-label="Learning progress charts"
            className="grid grid-cols-1 gap-5 lg:grid-cols-12"
          >
            <article className="flex flex-col justify-between rounded-2xl border border-slate-700/75 bg-[#091226]/90 p-5 lg:col-span-6">
              <div>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h2 className="text-base font-semibold text-white">
                      {copy.charts.accuracyTitle}
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-400">
                      {copy.charts.accuracySub}
                    </p>
                  </div>
                  <span className="rounded-full border border-slate-700 bg-[#0d1830] px-2.5 py-1 text-xs font-medium text-slate-300">
                    {copy.charts.accuracyPeriod}
                  </span>
                </div>

                <div className="mt-4 rounded-xl border border-slate-800/90 bg-[#050b18] p-4">
                  <div className="flex items-center justify-between text-[11px] font-medium text-slate-400 tabular-nums">
                    <span>100%</span>
                    <span className="text-slate-300">
                      {copy.charts.accuracyPeriod}
                    </span>
                  </div>

                  <div className="my-3 flex min-h-[112px] flex-col items-center justify-center rounded-lg border border-dashed border-slate-700/80 bg-[#081124]/60 px-4 py-5 text-center">
                    <p className="text-xs font-medium text-slate-200">
                      {copy.charts.accuracyUnavailable}
                    </p>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-400 tabular-nums">
                    <span>0%</span>
                    <span>
                      {statsSummary.last7Days[0]?.weekdayShort} –{' '}
                      {statsSummary.last7Days[statsSummary.last7Days.length - 1]?.weekdayShort}
                    </span>
                  </div>
                </div>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-slate-400">
                {copy.charts.accuracyFormulaNote}
              </p>
            </article>

            <article className="flex flex-col justify-between rounded-2xl border border-slate-700/75 bg-[#091226]/90 p-5 lg:col-span-6">
              <div>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h2 className="text-base font-semibold text-white">
                      {copy.charts.weeklyTitle}
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-400">
                      {copy.charts.weeklySub}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="rounded-full border border-teal-400/30 bg-teal-400/10 px-2.5 py-1 text-xs font-semibold text-teal-200 tabular-nums">
                      {copy.charts.weeklyTotalLabel}: {statsSummary.weeklyTotalCount}
                    </span>
                    <span className="rounded-full border border-violet-400/30 bg-violet-500/10 px-2.5 py-1 text-xs font-semibold text-violet-200 tabular-nums">
                      {statsSummary.streakDays} {copy.charts.streakLabel}
                    </span>
                  </div>
                </div>

                <div className="relative mt-4 rounded-xl border border-slate-800/90 bg-[#050b18] px-4 pt-5 pb-3">
                  <div className="mb-2 flex items-center justify-between text-[11px] text-slate-400">
                    <span>{copy.charts.dayGoalLabel}</span>
                    <span className="tabular-nums">
                      {copy.charts.sessionsUnit}
                    </span>
                  </div>

                  <div
                    role="list"
                    aria-label={copy.charts.weeklyTitle}
                    className="grid h-36 grid-cols-7 items-end gap-2 pt-2"
                  >
                    {statsSummary.last7Days.map((day, idx) => {
                      const metGoal = day.count >= dailyGoalThreshold;
                      const heightPct =
                        day.count === 0
                          ? 6
                          : Math.max(16, Math.round((day.count / maxBarCount) * 100));

                      return (
                        <div
                          key={day.key}
                          role="listitem"
                          className="group relative flex h-full flex-col items-center justify-end gap-1.5"
                        >
                          <span className="text-[11px] font-semibold text-slate-200 tabular-nums">
                            {day.count}
                          </span>

                          <div className="flex h-24 w-full max-w-[28px] items-end rounded-lg bg-slate-900/90 p-0.5 ring-1 ring-slate-800">
                            <button
                              type="button"
                              onMouseEnter={() =>
                                setHoveredBar({ index: idx, x: idx, y: day.count })
                              }
                              onMouseLeave={() => setHoveredBar(null)}
                              onFocus={() =>
                                setHoveredBar({ index: idx, x: idx, y: day.count })
                              }
                              onBlur={() => setHoveredBar(null)}
                              aria-label={`${day.weekdayShort}: ${day.count} ${copy.charts.sessionsUnit}, ${
                                metGoal ? copy.charts.goalMet : copy.charts.goalPending
                              }`}
                              style={{ height: `${heightPct}%` }}
                              className={`w-full rounded-md transition-all focus:outline-none focus:ring-2 focus:ring-sky-300 ${
                                metGoal
                                  ? 'bg-teal-400 hover:bg-teal-300'
                                  : day.count > 0
                                  ? 'bg-sky-500 hover:bg-sky-400'
                                  : 'bg-slate-700/60 hover:bg-slate-600/70'
                              }`}
                            />
                          </div>

                          <span className="text-[11px] font-medium text-slate-300">
                            {day.weekdayShort}
                          </span>

                          {hoveredBar?.index === idx && (
                            <div className="pointer-events-none absolute -top-9 z-20 whitespace-nowrap rounded-lg border border-slate-600 bg-slate-950 px-2.5 py-1 text-[11px] font-medium text-white shadow-lg tabular-nums">
                              {day.weekdayShort}: {day.count} {copy.charts.sessionsUnit} ·{' '}
                              {metGoal ? copy.charts.goalMet : copy.charts.goalPending}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-teal-400" />
                  <span>{copy.charts.goalMet}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-sky-500" />
                  <span>{copy.charts.goalPending}</span>
                </span>
              </div>
            </article>
          </section>

          <section
            aria-labelledby="continue-learning-heading"
            className="rounded-2xl border border-slate-700/75 bg-[#091226]/90 p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2
                  id="continue-learning-heading"
                  className="text-lg font-semibold text-white"
                >
                  {copy.continueLearning.sectionTitle}
                </h2>
                <p className="mt-0.5 text-xs text-slate-400">
                  {copy.continueLearning.sectionSub}
                </p>
              </div>
              <span className="rounded-full border border-sky-400/30 bg-sky-500/10 px-3 py-1 text-xs font-semibold text-sky-200">
                {unfinishedLesson
                  ? copy.continueLearning.badgeInProgress
                  : copy.continueLearning.badgeReady}
              </span>
            </div>

            <div className="mt-4 flex flex-col justify-between gap-4 rounded-xl border border-slate-800 bg-[#050b18] p-4 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3.5">
                <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-sky-400/25 bg-sky-500/10 text-sky-300">
                  <BookOpen size={19} aria-hidden="true" />
                </div>
                <div>
                  <div className="text-xs font-semibold tracking-wider text-teal-300 uppercase">
                    {unfinishedLesson
                      ? getSubjectName(
                          unfinishedLesson.subject_id
                            ? subjectById.get(unfinishedLesson.subject_id)
                            : undefined,
                          language,
                          copy.continueLearning.subjectFallback
                        )
                      : copy.continueLearning.subjectFallback}
                  </div>
                  <h3 className="mt-0.5 text-base font-semibold text-white">
                    {unfinishedLesson
                      ? copy.continueLearning.incompleteLessonTitle
                      : copy.continueLearning.emptyTitle}
                  </h3>
                  <p className="mt-1 text-sm text-slate-300">
                    {unfinishedLesson
                      ? copy.continueLearning.incompleteLessonDesc
                      : copy.continueLearning.emptyDesc}
                  </p>
                </div>
              </div>

              <Link
                href="/app/learning"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-sky-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-300"
              >
                <Play size={15} aria-hidden="true" />
                <span>
                  {unfinishedLesson
                    ? copy.continueLearning.resumeAction
                    : copy.continueLearning.startAction}
                </span>
              </Link>
            </div>
          </section>

          <section
            aria-labelledby="explore-stem-heading"
            className="rounded-2xl border border-slate-700/75 bg-[#091226]/90 p-5"
          >
            <div className="flex items-center gap-2">
              <Compass size={18} className="text-teal-300" aria-hidden="true" />
              <h2
                id="explore-stem-heading"
                className="text-lg font-semibold text-white"
              >
                {copy.exploreStem.sectionTitle}
              </h2>
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              {copy.exploreStem.sectionSub}
            </p>

            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
              {copy.exploreStem.items.map((item) => (
                <article
                  key={item.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-800 bg-[#050b18] p-4 transition hover:border-sky-400/40"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[11px] font-semibold tracking-wider text-violet-300 uppercase">
                        {item.discipline}
                      </span>
                      <StemMotif motif={item.motif} />
                    </div>
                    <h3 className="mt-2 text-base font-semibold text-white">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                      {item.description}
                    </p>
                  </div>

                  <Link
                    href={item.href}
                    className="mt-4 inline-flex items-center justify-between rounded-xl border border-slate-700/90 bg-[#0c1730] px-3.5 py-2 text-xs font-semibold text-white transition hover:border-teal-300/50 hover:bg-[#132347] focus:outline-none focus:ring-2 focus:ring-teal-300"
                  >
                    <span>{copy.exploreStem.openLabel}</span>
                    <ArrowUpRight size={15} className="text-teal-300" aria-hidden="true" />
                  </Link>
                </article>
              ))}
            </div>
          </section>

          <section
            aria-labelledby="recommended-practice-heading"
            className="rounded-2xl border border-slate-700/75 bg-[#091226]/90 p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2
                  id="recommended-practice-heading"
                  className="flex items-center gap-2 text-lg font-semibold text-white"
                >
                  <Target size={18} className="text-violet-300" aria-hidden="true" />
                  <span>{copy.recommendedPractice.sectionTitle}</span>
                </h2>
                <p className="mt-0.5 text-xs text-slate-400">
                  {copy.recommendedPractice.sectionSub}
                </p>
              </div>

              <Link
                href="/app/practice"
                className="inline-flex items-center gap-1.5 rounded-xl border border-violet-400/35 bg-violet-500/15 px-3.5 py-2 text-xs font-semibold text-violet-100 transition hover:border-violet-300/60 hover:bg-violet-500/25 focus:outline-none focus:ring-2 focus:ring-violet-300"
              >
                <span>{copy.recommendedPractice.practiceAction}</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
            </div>

            {practiceRecommendations.length > 0 ? (
              <div className="mt-4 grid grid-cols-1 gap-3.5 md:grid-cols-3">
                {practiceRecommendations.map((rec) => (
                  <div
                    key={rec.id}
                    className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#050b18] p-4"
                  >
                    <div>
                      <h3 className="text-sm font-semibold text-white">{rec.title}</h3>
                      <p className="mt-1 text-xs text-slate-400 tabular-nums">
                        {copy.recommendedPractice.basedOnPrefix} {rec.count}{' '}
                        {copy.recommendedPractice.sessionsCountSuffix}
                      </p>
                    </div>
                    <Link
                      href={rec.href}
                      className="rounded-lg border border-slate-700 bg-[#0c1730] px-3 py-1.5 text-xs font-semibold text-teal-300 transition hover:border-teal-300/50 focus:outline-none focus:ring-2 focus:ring-teal-300"
                    >
                      {copy.recommendedPractice.practiceAction}
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-4 rounded-xl border border-slate-800 bg-[#050b18] p-4">
                <h3 className="text-sm font-semibold text-white">
                  {copy.recommendedPractice.fallbackTitle}
                </h3>
                <p className="mt-1 text-sm text-slate-300">
                  {copy.recommendedPractice.fallbackDesc}
                </p>
              </div>
            )}
          </section>
        </>
      )}

      {settingsOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="settings-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
          onClick={() => setSettingsOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-slate-700 bg-[#091226] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 id="settings-modal-title" className="text-lg font-semibold text-white">
                  {copy.modals.settingsTitle}
                </h2>
                <p className="mt-1 text-xs text-slate-400">{copy.modals.settingsSub}</p>
              </div>
              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                aria-label={copy.modals.done}
                className="rounded-lg border border-slate-700 bg-[#0d1830] p-1.5 text-slate-300 transition hover:text-white focus:outline-none focus:ring-2 focus:ring-sky-300"
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>

            <div className="mt-5">
              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-200">
                <Globe size={14} className="text-teal-300" aria-hidden="true" />
                <span>{copy.modals.languageLabel}</span>
              </label>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {(
                  [
                    { code: 'en', label: 'English' },
                    { code: 'uz', label: "O'zbekcha" },
                    { code: 'ru', label: 'Русский' },
                  ] as const
                ).map((option) => {
                  const selected = language === option.code;
                  return (
                    <button
                      key={option.code}
                      type="button"
                      onClick={() => setLanguage(option.code)}
                      className={`rounded-xl border px-3 py-2 text-xs font-semibold transition focus:outline-none focus:ring-2 focus:ring-teal-300 ${
                        selected
                          ? 'border-teal-300 bg-teal-400/15 text-white'
                          : 'border-slate-700 bg-[#050b18] text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-5">
              <label
                htmlFor="dashboard-date-region"
                className="flex items-center gap-1.5 text-xs font-semibold text-slate-200"
              >
                <Calendar size={14} className="text-violet-300" aria-hidden="true" />
                <span>{copy.modals.regionLabel}</span>
              </label>
              <select
                id="dashboard-date-region"
                value={dateLocale}
                onChange={(e) => setDateLocale(e.target.value)}
                className="mt-2 w-full rounded-xl border border-slate-700 bg-[#050b18] px-3.5 py-2 text-sm text-white focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-400"
              >
                <option value="auto">{copy.modals.regionAuto}</option>
                <option value="en-US">English (United States)</option>
                <option value="en-GB">English (United Kingdom)</option>
                <option value="uz-UZ">O‘zbekcha (O‘zbekiston)</option>
                <option value="ru-RU">Русский (Россия)</option>
              </select>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                className="rounded-xl bg-sky-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-300"
              >
                {copy.modals.done}
              </button>
            </div>
          </div>
        </div>
      )}

      {rankOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="tier-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
          onClick={() => setRankOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-slate-700 bg-[#091226] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2
                  id="tier-modal-title"
                  className="flex items-center gap-2 text-lg font-semibold text-white"
                >
                  <ShieldCheck size={18} className="text-teal-300" aria-hidden="true" />
                  <span>{copy.modals.tierTitle}</span>
                </h2>
                <p className="mt-1 text-xs text-slate-400">{copy.modals.tierSub}</p>
              </div>
              <button
                type="button"
                onClick={() => setRankOpen(false)}
                aria-label={copy.modals.done}
                className="rounded-lg border border-slate-700 bg-[#0d1830] p-1.5 text-slate-300 transition hover:text-white focus:outline-none focus:ring-2 focus:ring-sky-300"
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 space-y-2.5">
              {copy.modals.tiers.map((tier) => (
                <div
                  key={tier.code}
                  className={`rounded-xl border p-3.5 ${
                    tier.current
                      ? 'border-teal-300/60 bg-teal-400/10'
                      : 'border-slate-800 bg-[#050b18]'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-teal-300">{tier.code}</span>
                    <span className="text-sm text-white">{tier.name}</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-300">{tier.criteria}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}