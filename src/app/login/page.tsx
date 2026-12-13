'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Logo } from '@/components/ui/Logo';
import { Button } from '@/components/ui/Button';
import { LogIn, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const checkUser = async () => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (user) router.push('/app/dashboard');
    };
    checkUser();
  }, [router]);

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError('');
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    if (error) {
      setError(error.message);
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-ink-950 p-4">
      <div className="w-full max-w-md">
        <div className="mb-8 flex justify-center">
          <Link href="/"><Logo size={40} /></Link>
        </div>
        
        <div className="rounded-2xl border border-white/5 bg-ink-900/60 p-8 backdrop-blur-xl">
          <h1 className="font-display text-2xl font-bold text-white">Welcome back</h1>
          <p className="mt-2 text-sm text-white/60">Sign in to continue your learning journey.</p>

          <div className="mt-8 space-y-4">
            <Button 
              onClick={handleGoogleLogin} 
              loading={loading}
              icon={<LogIn size={18} />}
              className="w-full"
            >
              Continue with Google
            </Button>
            
            {error && (
              <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
                {error}
              </div>
            )}
          </div>

          <div className="mt-6 text-center text-xs text-white/40">
            By continuing, you agree to our Terms of Service.
          </div>
        </div>

        <div className="mt-6 text-center">
          <Link href="/" className="inline-flex items-center gap-2 text-sm text-white/60 hover:text-white transition">
            <ArrowLeft size={14} /> Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}