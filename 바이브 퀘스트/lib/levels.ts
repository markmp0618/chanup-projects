export const LEVEL_THRESHOLDS = [0, 100, 350, 850] as const;

export const LEVEL_NAMES: Record<number, string> = {
  1: 'Newbie Coder',
  2: 'Vibe Builder',
  3: 'Quest Slayer',
  4: 'AI Wizard',
};

export function getLevel(xp: number): number {
  if (xp >= 850) return 4;
  if (xp >= 350) return 3;
  if (xp >= 100) return 2;
  return 1;
}

export function xpToNextLevel(xp: number): { current: number; next: number; progress: number } {
  const level = getLevel(xp);
  if (level >= 4) return { current: xp, next: 850, progress: 100 };
  const current = LEVEL_THRESHOLDS[level - 1];
  const next = LEVEL_THRESHOLDS[level];
  const progress = Math.round(((xp - current) / (next - current)) * 100);
  return { current, next, progress };
}
