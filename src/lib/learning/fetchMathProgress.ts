import { createClient } from '@/lib/supabase/server';

export type ModuleStatus = 'complete' | 'active' | 'locked';

export interface MathProgressEntry {
  status: ModuleStatus;
  progress: number;
}

export type MathProgressMap = Record<string, MathProgressEntry>;

/**
 * Loads the current user's module progress for Mathematics.
 * Ensures every math module has a row for the user first (via the
 * bootstrap_math_progress RPC), then returns a lookup map keyed
 * by module id.
 */
export async function loadMathProgressServer(): Promise<MathProgressMap> {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return {};

  await supabase.rpc('bootstrap_math_progress');

  const { data, error } = await supabase
    .from('user_module_progress')
    .select('module_id, progress, status, learning_modules!inner(subject_id)')
    .eq('user_id', user.id);

  if (error || !data) return {};

  const map: MathProgressMap = {};
  for (const row of data as Array<{
    module_id: string;
    progress: number;
    status: ModuleStatus;
  }>) {
    map[row.module_id] = {
      status: row.status,
      progress: row.progress
    };
  }
  return map;
}