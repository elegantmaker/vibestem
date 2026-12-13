-- VIBESTEM Phase 1 database schema
-- Run this in Supabase -> SQL Editor -> New query -> Run

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Profiles (one per auth.users row, created by trigger)
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  display_name TEXT,
  avatar_url TEXT,
  preferred_language TEXT NOT NULL DEFAULT 'en' CHECK (preferred_language IN ('en','uz','ru')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Subjects catalog
CREATE TABLE public.subjects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name_en TEXT NOT NULL,
  name_uz TEXT NOT NULL,
  name_ru TEXT NOT NULL,
  icon TEXT,
  color TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.subjects (slug, name_en, name_uz, name_ru, icon, color) VALUES
  ('mathematics', 'Mathematics', 'Matematika', 'Математика', 'calculator', 'electric'),
  ('physics', 'Physics', 'Fizika', 'Физика', 'atom', 'violet'),
  ('engineering', 'Engineering', 'Muhandislik', 'Инженерия', 'cog', 'cyan');

-- Learning activity (immutable log per student)
CREATE TABLE public.learning_activity (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  subject_id UUID REFERENCES public.subjects(id) ON DELETE SET NULL,
  activity_type TEXT NOT NULL CHECK (activity_type IN ('lesson','practice','experiment','game','exam')),
  duration_seconds INTEGER NOT NULL DEFAULT 0,
  completed BOOLEAN NOT NULL DEFAULT FALSE,
  metadata JSONB DEFAULT '{}'::jsonb,
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_activity_student ON public.learning_activity(student_id, occurred_at DESC);
CREATE INDEX idx_activity_type ON public.learning_activity(activity_type);

-- Achievements catalog
CREATE TABLE public.achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL,
  title_en TEXT NOT NULL,
  title_uz TEXT NOT NULL,
  title_ru TEXT NOT NULL,
  description_en TEXT NOT NULL,
  description_uz TEXT NOT NULL,
  description_ru TEXT NOT NULL,
  icon TEXT,
  threshold_type TEXT NOT NULL,
  threshold_value INTEGER NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Student earned achievements
CREATE TABLE public.student_achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  achievement_id UUID NOT NULL REFERENCES public.achievements(id) ON DELETE CASCADE,
  earned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(student_id, achievement_id)
);
CREATE INDEX idx_student_achievements_student ON public.student_achievements(student_id);

-- Trigger: auto-create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  display TEXT;
  avatar TEXT;
BEGIN
  display := COALESCE(
    NEW.raw_user_meta_data->>'full_name',
    NEW.raw_user_meta_data->>'name',
    split_part(NEW.email, '@', 1)
  );
  avatar := NEW.raw_user_meta_data->>'avatar_url';
  INSERT INTO public.profiles (id, email, display_name, avatar_url)
  VALUES (NEW.id, NEW.email, display, avatar);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Trigger: auto-update updated_at
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS profiles_updated_at ON public.profiles;
CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Secure profile update function (only allows safe fields)
CREATE OR REPLACE FUNCTION public.update_profile(
  p_display_name TEXT,
  p_preferred_language TEXT
) RETURNS VOID AS $$
BEGIN
  IF p_preferred_language NOT IN ('en', 'uz', 'ru') THEN
    RAISE EXCEPTION 'Invalid language code';
  END IF;
  
  UPDATE public.profiles
  SET display_name = p_display_name,
      preferred_language = p_preferred_language
  WHERE id = auth.uid();
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Profile not found';
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_activity ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_achievements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "profiles_select_own" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

REVOKE UPDATE ON public.profiles FROM authenticated;

CREATE POLICY "subjects_select_authenticated" ON public.subjects
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "activity_insert_own" ON public.learning_activity
  FOR INSERT WITH CHECK (auth.uid() = student_id);
CREATE POLICY "activity_select_own" ON public.learning_activity
  FOR SELECT USING (auth.uid() = student_id);

CREATE POLICY "achievements_select_authenticated" ON public.achievements
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "student_achievements_select_own" ON public.student_achievements
  FOR SELECT USING (auth.uid() = student_id);

GRANT EXECUTE ON FUNCTION public.update_profile TO authenticated;