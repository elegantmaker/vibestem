'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { Profile } from '@/types';

export function useProfile() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    async function load() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { setLoading(false); return; }
      const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single();
      if (mounted) { setProfile(data); setLoading(false); }
    }
    load();
    return () => { mounted = false; };
  }, []);

  const update = async (updates: { display_name?: string | null; preferred_language?: string }) => {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    
    const { error } = await supabase.rpc('update_profile', {
      p_display_name: updates.display_name ?? profile?.display_name,
      p_preferred_language: updates.preferred_language ?? profile?.preferred_language
    });
    
    if (error) throw error;
    
    const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single();
    if (data) setProfile(data);
  };

  return { profile, loading, update };
}