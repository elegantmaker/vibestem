import { unstable_cache } from 'next/cache';
import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import type { SupportedLanguage } from '@/types';

export type SubjectKey = 'mathematics' | 'physics' | 'engineering';

export interface ModuleLang {
  title: string;
  desc: string;
}

export interface ServerModule {
  id: string;
  slug: string;
  position: number;
  concept: string;
  lessons: number;
  duration: string;
  i18n: Record<SupportedLanguage, ModuleLang>;
}

export type ServerModulesBySubject = Record<SubjectKey, ServerModule[]>;

interface RawRow {
  id: string;
  subject_id: string;
  slug: string;
  position: number;
  title_en: string;
  title_uz: string;
  title_ru: string;
  desc_en: string;
  desc_uz: string;
  desc_ru: string;
  concept: string;
  lessons_count: number;
  duration_minutes: number;
}

function formatDuration(minutes: number): string {
  if (!minutes) return '0m';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h ? `${h}h ${m.toString().padStart(2, '0')}m` : `${m}m`;
}

/**
 * Cached fetch using a COOKIE-FREE Supabase client.
 * This is safe inside unstable_cache because it does not call cookies().
 * The modules/subjects tables are global (not per-user), so no auth needed.
 */
const getCachedModules = unstable_cache(
  async (): Promise<ServerModulesBySubject> => {
    const supabase = createSupabaseClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
          detectSessionInUrl: false,
        },
      }
    );

    const { data: subjects, error: subErr } = await supabase
      .from('subjects')
      .select('id, slug');
    if (subErr) throw new Error(subErr.message);
    if (!subjects) return { mathematics: [], physics: [], engineering: [] };

    const idBySlug: Record<string, string> = {};
    for (const s of subjects) idBySlug[s.slug] = s.id;

    const { data: rows, error: rowsErr } = await supabase
      .from('learning_modules')
      .select('*')
      .order('position', { ascending: true });
    if (rowsErr) throw new Error(rowsErr.message);

    const out: ServerModulesBySubject = { mathematics: [], physics: [], engineering: [] };
    if (!rows) return out;

    const slugBySubjectId: Record<string, SubjectKey> = {};
    for (const key of ['mathematics', 'physics', 'engineering'] as SubjectKey[]) {
      const id = idBySlug[key];
      if (id) slugBySubjectId[id] = key;
    }

    for (const r of rows as RawRow[]) {
      const subjectKey = slugBySubjectId[r.subject_id];
      if (!subjectKey) continue;
      out[subjectKey].push({
        id: r.id,
        slug: r.slug,
        position: r.position,
        concept: r.concept,
        lessons: r.lessons_count,
        duration: formatDuration(r.duration_minutes),
        i18n: {
          en: { title: r.title_en, desc: r.desc_en },
          uz: { title: r.title_uz, desc: r.desc_uz },
          ru: { title: r.title_ru, desc: r.desc_ru }
        }
      });
    }
    return out;
  },
  ['learning-modules-all'],
  {
    revalidate: 60 * 60,
    tags: ['learning-modules']
  }
);

export async function loadAllModulesServer(): Promise<ServerModulesBySubject> {
  return getCachedModules();
}