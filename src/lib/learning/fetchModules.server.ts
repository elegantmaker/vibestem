import { unstable_cache } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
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
  /** Localized strings for all three languages, so client-side switch is instant. */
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

/** Raw uncached fetch — only runs when the cache is cold or expired. */
async function fetchModulesFromDb(): Promise<ServerModulesBySubject> {
  const supabase = await createClient();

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
}

/**
 * Cached version — modules + subjects barely ever change, so we cache
 * the result for 1 hour. First request after expiry hits Supabase;
 * every other request within the hour is instant.
 *
 * Cache tag: `learning-modules` — call `revalidateTag('learning-modules')`
 * from anywhere if you ever want to invalidate manually.
 */
const getCachedModules = unstable_cache(
  fetchModulesFromDb,
  ['learning-modules-all'],
  {
    revalidate: 60 * 60, // 1 hour
    tags: ['learning-modules']
  }
);

/**
 * Public entry point. Same signature as before — no changes at call sites.
 */
export async function loadAllModulesServer(): Promise<ServerModulesBySubject> {
  return getCachedModules();
}