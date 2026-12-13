'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { Profile } from '@/types';

export function useAuth() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = createClient();
    let mounted = true;

    async function load() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user || !mounted) { setLoading(false); return; }
      const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single();
      if (mounted) { setProfile(data); setLoading(false); }
    }

    load();

    const { data: sub } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (!session) {
        if (mounted) { setProfile(null); setLoading(false); }
        return;
      }
      const { data } = await supabase.from('profiles').select('*').eq('id', session.user.id).single();
      if (mounted) setProfile(data);
    });

    return () => { mounted = false; sub.subscription.unsubscribe(); };
  }, []);

  return { profile, loading };
}