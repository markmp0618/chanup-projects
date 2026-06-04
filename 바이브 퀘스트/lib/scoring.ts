import type { Grade } from './types';

export function computeScore(timeRemaining: number, totalTime: number): number {
  if (totalTime <= 0) return 0;
  return Math.round((timeRemaining / totalTime) * 100);
}

export function gradeFor(score: number): Grade {
  if (score >= 80) return 'S';
  if (score >= 60) return 'A';
  if (score >= 40) return 'B';
  return 'C';
}

export const GRADE_LABELS: Record<Grade, string> = {
  S: '완벽해요! 🏆',
  A: '훌륭해요! ⭐',
  B: '잘 했어요! 👍',
  C: '완성했어요! 🎉',
};
