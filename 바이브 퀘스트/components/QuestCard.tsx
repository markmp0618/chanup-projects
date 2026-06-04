import Link from 'next/link';
import type { Quest, Difficulty } from '@/lib/types';

const DIFFICULTY_CONFIG: Record<
  Difficulty,
  { label: string; badgeClass: string; borderClass: string }
> = {
  easy: {
    label: '쉬움',
    badgeClass: 'bg-success/20 text-success border border-success/30',
    borderClass: 'hover:border-success/50',
  },
  medium: {
    label: '보통',
    badgeClass: 'bg-warning/20 text-warning border border-warning/30',
    borderClass: 'hover:border-warning/50',
  },
  hard: {
    label: '어려움',
    badgeClass: 'bg-danger/20 text-danger border border-danger/30',
    borderClass: 'hover:border-danger/50',
  },
};

function formatTime(seconds: number): string {
  if (seconds < 60) return `${seconds}초`;
  return `${Math.floor(seconds / 60)}분`;
}

interface Props {
  quest: Quest;
  isCompleted?: boolean;
}

export default function QuestCard({ quest, isCompleted = false }: Props) {
  const cfg = DIFFICULTY_CONFIG[quest.difficulty];

  return (
    <Link
      href={`/quest/${quest.id}`}
      className={`group relative flex flex-col rounded-xl border bg-white p-5 transition-all duration-200
        dark:bg-zinc-900
        ${
          isCompleted
            ? 'border-success/40 dark:border-success/30 hover:border-success/70'
            : `border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:bg-zinc-800/60 ${cfg.borderClass}`
        }`}
    >
      {/* Completed badge */}
      {isCompleted && (
        <div className="absolute right-3 top-3">
          <span className="flex items-center gap-1 rounded-full border border-success/30 bg-success/20 px-2 py-0.5 text-xs font-semibold text-success">
            ✓ 완료
          </span>
        </div>
      )}

      {/* Title + difficulty */}
      <div className="mb-3 flex items-start justify-between gap-2">
        <h3 className="text-base font-semibold leading-snug text-zinc-900 dark:text-zinc-100">
          {quest.title}
        </h3>
        {!isCompleted && (
          <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${cfg.badgeClass}`}>
            {cfg.label}
          </span>
        )}
      </div>

      {/* Description */}
      <p className="mb-4 flex-1 text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
        {quest.description}
      </p>

      {/* Requirement count */}
      <p className="mb-4 text-xs text-zinc-400 dark:text-zinc-500">
        체크리스트 {quest.requirements.length}개
      </p>

      {/* Footer */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3 text-sm">
          <span className="flex items-center gap-1 font-semibold text-yellow-500 dark:text-yellow-400">
            ⭐ {quest.xp} XP
          </span>
          <span className="flex items-center gap-1 text-zinc-400 dark:text-zinc-500">
            ⏱ {formatTime(quest.timeLimit)}
          </span>
        </div>
        <span className="text-xs font-medium text-primary opacity-0 transition-opacity group-hover:opacity-100">
          시작하기 →
        </span>
      </div>
    </Link>
  );
}
