export type SupportedLanguage = 'en' | 'uz' | 'ru';

export interface Profile {
  id: string;
  email: string;
  display_name: string | null;
  avatar_url: string | null;
  preferred_language: SupportedLanguage;
  created_at: string;
}

export interface Subject {
  id: string;
  slug: string;
  name_en: string;
  name_uz: string;
  name_ru: string;
  icon: string;
  color: string;
}

export interface LearningActivity {
  id: string;
  student_id: string;
  subject_id: string | null;
  activity_type: 'lesson' | 'practice' | 'experiment' | 'game' | 'exam';
  duration_seconds: number;
  completed: boolean;
  occurred_at: string;
}

export interface DashboardStats {
  completedLessons: number;
  practiceQuestions: number;
  streakDays: number;
  totalSeconds: number;
}