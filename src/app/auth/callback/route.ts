import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const next = searchParams.get('next') ?? '/app/dashboard';

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      // One-time bootstrap: ensure this user has 15 math progress rows.
      // Safe to call on every sign-in — the RPC itself checks whether
      // rows already exist before inserting anything.
      try {
        await supabase.rpc('bootstrap_math_progress');
      } catch {
        // Bootstrap failure must never block login. The user can still
        // browse; missing progress simply means empty placeholders.
      }

      return NextResponse.redirect(`${origin}${next}`);
    }
  }
  return NextResponse.redirect(`${origin}/?error=auth_failed`);
}