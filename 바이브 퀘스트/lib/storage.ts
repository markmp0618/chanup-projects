import type { UserProgress } from './types';

const KEY = 'vibequest:progress';

const DEFAULT: UserProgress = {
  version: 1,
  xp: 0,
  level: 1,
  completedQuests: [],
};

export function loadProgress(): UserProgress {
  if (typeof window === 'undefined') return DEFAULT;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return DEFAULT;
    const parsed = JSON.parse(raw) as UserProgress;
    if (parsed.version !== 1) return DEFAULT;
    return parsed;
  } catch {
    return DEFAULT;
  }
}

export function saveProgress(progress: UserProgress): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(KEY, JSON.stringify(progress));
  } catch {
    // quota exceeded or private mode — silent fail
  }
}

export function clearProgress(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(KEY);
  } catch {
    // silent fail
  }
}
