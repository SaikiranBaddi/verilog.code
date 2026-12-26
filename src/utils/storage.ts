import type { CategorySlug } from '../data/taxonomy';

export interface McqAttempt {
  selectedIndex: number;
  correct: boolean;
  category: CategorySlug;
  updatedAt: number;
}

export interface LearningProgressState {
  completedLessons: string[];
  completedProjects: string[];
  bookmarkedNotes: string[];
  masteredInterviews: string[];
  solvedBugs: string[];
  mcqAttempts: Record<string, McqAttempt>;
}

const KEYS = {
  completedLessons: 'verilog_completed_lessons',
  completedProjects: 'verilog_completed_projects',
  bookmarkedNotes: 'verilog_bookmarked_notes',
  masteredInterviews: 'verilog_mastered_interviews',
  solvedBugs: 'verilog_solved_bugs',
  mcqAttempts: 'verilog_mcq_progress',
} as const;

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota errors cleanly
  }
}

export function loadProgressState(): LearningProgressState {
  return {
    completedLessons: readJson<string[]>(KEYS.completedLessons, []),
    completedProjects: readJson<string[]>(KEYS.completedProjects, []),
    bookmarkedNotes: readJson<string[]>(KEYS.bookmarkedNotes, []),
    masteredInterviews: readJson<string[]>(KEYS.masteredInterviews, []),
    solvedBugs: readJson<string[]>(KEYS.solvedBugs, []),
    mcqAttempts: readJson<Record<string, McqAttempt>>(KEYS.mcqAttempts, {}),
  };
}

export function toggleStoredId(key: keyof Omit<typeof KEYS, 'mcqAttempts'>, id: string): string[] {
  const current = readJson<string[]>(KEYS[key], []);
  const exists = current.includes(id);
  const next = exists ? current.filter((item) => item !== id) : [...current, id];
  writeJson(KEYS[key], next);
  return next;
}

export function addStoredId(key: keyof Omit<typeof KEYS, 'mcqAttempts'>, id: string): string[] {
  const current = readJson<string[]>(KEYS[key], []);
  if (current.includes(id)) return current;
  const next = [...current, id];
  writeJson(KEYS[key], next);
  return next;
}

export function recordMcqAttempt(mcqId: string, attempt: McqAttempt): Record<string, McqAttempt> {
  const current = readJson<Record<string, McqAttempt>>(KEYS.mcqAttempts, {});
  const next = { ...current, [mcqId]: attempt };
  writeJson(KEYS.mcqAttempts, next);
  return next;
}

export function resetMcqProgress(): Record<string, McqAttempt> {
  writeJson(KEYS.mcqAttempts, {});
  return {};
}
