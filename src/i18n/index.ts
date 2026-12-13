import en from './en';
import uz from './uz';
import ru from './ru';
import type { SupportedLanguage } from '@/types';

export const dictionaries = { en, uz, ru };
export type Dictionary = Record<string, any>;

export function getDictionary(lang: SupportedLanguage): Dictionary {
  return dictionaries[lang] ?? en;
}

export const languageMeta: { code: SupportedLanguage; label: string; flag: string }[] = [
  { code: 'en', label: 'English', flag: 'EN' },
  { code: 'uz', label: "O'zbekcha", flag: 'UZ' },
  { code: 'ru', label: 'Русский', flag: 'RU' }
];