import { createClient } from '@/lib/supabase/server';

export type ModuleStatus = 'complete' | 'active' | 'locked';

export interface MathProgressEntry {
  status: ModuleStatus;
  progress: number;
}

export type MathProgressMap = Record<string, MathProgressEntry>;

/**
 * Loads the current user's module progress for Mathematics.
 *
 * NOTE: This no longer calls the `bootstrap_math_progress` RPC.
 * The RPC is now called ONCE when a user signs in (see /auth/callback),
 * so it's not on every page load. If the user somehow has no rows
 * (e.g. signed up before this change), they simply show no progress
 * until their next sign-in.
 */
export async function loadMathProgressServer(): Promise<MathProgressMap> {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return {};

  const { data, error } = await supabase
    .from('user_module_progress')
    .select('module_id, progress, status')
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