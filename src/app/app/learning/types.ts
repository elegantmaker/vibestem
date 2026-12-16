import type { SubjectKey } from '@/lib/learning/fetchModules.server';

export type Status = 'complete' | 'active' | 'locked';

export interface UI {
  id: string;
  title: string;
  desc: string;
  concept: string;
  lessons: number;
  duration: string;
  status: Status;
  progress: number;
}

/**
 * The shared contract every subject-dimension component follows.
 * Passing these props lets the parent LearningClient control which
 * module is selected / hovered so the shared sidebar stays in sync.
 */
export interface DimensionProps {
  modules: UI[];
  selectedIndex: number;
  hoverIdx: number | null;
  onSelectIndex: (i: number) => void;
  onHoverIdx: (i: number | null) => void;
  /** Optional — search filter text (used by Physics / Engineering). */
  query?: string;
}

/** The three subject keys we render, typed for convenience. */
export type LearningSubjectKey = SubjectKey;