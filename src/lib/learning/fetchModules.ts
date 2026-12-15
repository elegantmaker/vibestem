import { createClient } from '@/lib/supabase/client';
import type { SupportedLanguage } from '@/types';

export type SubjectKey = 'mathematics' | 'physics' | 'engineering';
export type ModuleStatus = 'complete' | 'active' | 'locked';

export interface ModuleRow {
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

export interface Module {
  id: string;
  slug: string;
  position: number;
  title: string;
  desc: string;
  concept: string;
  lessons: number;
  duration: string;
  status: ModuleStatus;
  progress: number;
}

function pickLang(row: Record<string, unknown>, field: string, lang: SupportedLanguage): string {
  const v = row[`${field}_${lang}`];
  if (typeof v === 'string' && v) return v;
  const fallback = row[`${field}_en`];
  return typeof fallback === 'string' ? fallback : '';
}

function formatDuration(minutes: number): string {
  if (!minutes) return '0m';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h ? `${h}h ${m.toString().padStart(2, '0')}m` : `${m}m`;
}

// Placeholder so the atlas renders before real per-user progress exists.
function placeholderStatus(position: number): { status: ModuleStatus; progress: number } {
  if (position === 0) return { status: 'complete', progress: 100 };
  if (position === 1) return { status: 'active', progress: 45 };
  return { status: 'locked', progress: 0 };
}

export async function fetchModulesForSubject(
  subjectSlug: SubjectKey,
  lang: SupportedLanguage
): Promise<Module[]> {
  const supabase = createClient();

  const { data: subject, error: subjectError } = await supabase
    .from('subjects')
    .select('id')
    .eq('slug', subjectSlug)
    .single();

  if (subjectError || !subject) {
    throw new Error(subjectError?.message ?? `Subject "${subjectSlug}" not found`);
  }

  const { data: rows, error: rowsError } = await supabase
    .from('learning_modules')
    .select('*')
    .eq('subject_id', subject.id)
    .order('position', { ascending: true });

  if (rowsError) throw new Error(rowsError.message);
  if (!rows) return [];

  return (rows as ModuleRow[]).map((row) => {
    const { status, progress } = placeholderStatus(row.position);
    const r = row as unknown as Record<string, unknown>;
    return {
      id: row.id,
      slug: row.slug,
      position: row.position,
      title: pickLang(r, 'title', lang),
      desc: pickLang(r, 'desc', lang),
      concept: row.concept,
      lessons: row.lessons_count,
      duration: formatDuration(row.duration_minutes),
      status,
      progress
    };
  });
}

export async function fetchAllModules(
  lang: SupportedLanguage
): Promise<Record<SubjectKey, Module[]>> {
  const [mathematics, physics, engineering] = await Promise.all([
    fetchModulesForSubject('mathematics', lang),
    fetchModulesForSubject('physics', lang),
    fetchModulesForSubject('engineering', lang)
  ]);
  return { mathematics, physics, engineering };
}