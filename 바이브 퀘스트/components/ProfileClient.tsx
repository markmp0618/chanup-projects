'use client';

import Link from 'next/link';
import Navbar from '@/components/Navbar';
import BadgeCard from '@/components/BadgeCard';
import { useGame, useGameDispatch } from '@/context/GameContext';
import { getQuestById } from '@/lib/quests';
import { LEVEL_NAMES, xpToNextLevel } from '@/lib/levels';

export default function ProfileClient() {
  const { hydrated, xp, level, completedQuests } = useGame();
  const dispatch = useGameDispatch();
  const levelProgress = xpToNextLevel(xp);

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-10">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
              프로필
            </h1>
            <p className="mt-2 text-zinc-500 dark:text-zinc-400">
              퀘스트 진행과 획득한 배지를 확인하세요.
            </p>
          </div>
          <button
            type="button"
            onClick={() => dispatch({ type: 'RESET' })}
            className="w-fit rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-600 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            진행 초기화
          </button>
        </div>

        {!hydrated ? (
          <div className="grid gap-4 sm:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-32 animate-pulse rounded-xl bg-zinc-200 dark:bg-zinc-800"
              />
            ))}
          </div>
        ) : (
          <>
            <div className="mb-10 grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
                <p className="text-sm text-zinc-400">총 XP</p>
                <p className="mt-2 text-3xl font-bold text-zinc-900 dark:text-zinc-100">
                  {xp.toLocaleString()}
                </p>
              </div>
              <div className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
                <p className="text-sm text-zinc-400">레벨</p>
                <p className="mt-2 text-3xl font-bold text-zinc-900 dark:text-zinc-100">
                  Lv.{level}
                </p>
                <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                  {LEVEL_NAMES[level]}
                </p>
              </div>
              <div className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
                <p className="text-sm text-zinc-400">완료 퀘스트</p>
                <p className="mt-2 text-3xl font-bold text-zinc-900 dark:text-zinc-100">
                  {completedQuests.length}
                </p>
              </div>
            </div>

            <div className="mb-10 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
              <div className="mb-2 flex items-center justify-between text-sm">
                <span className="font-medium text-zinc-700 dark:text-zinc-300">
                  다음 레벨까지
                </span>
                <span className="text-zinc-400">
                  {levelProgress.progress}%
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                <div
                  className="h-full rounded-full bg-primary"
                  style={{ width: `${levelProgress.progress}%` }}
                />
              </div>
            </div>

            {completedQuests.length === 0 ? (
              <div className="rounded-xl border border-dashed border-zinc-300 p-10 text-center dark:border-zinc-700">
                <p className="font-semibold text-zinc-700 dark:text-zinc-300">
                  아직 완료한 퀘스트가 없어요.
                </p>
                <Link
                  href="/"
                  className="mt-4 inline-flex rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white"
                >
                  첫 퀘스트 시작하기
                </Link>
              </div>
            ) : (
              <div className="grid gap-5 lg:grid-cols-2">
                {completedQuests.map((completion) => {
                  const quest = getQuestById(completion.questId);
                  if (!quest) return null;
                  return (
                    <BadgeCard
                      key={`${completion.questId}-${completion.completedAt}`}
                      quest={quest}
                      completion={completion}
                    />
                  );
                })}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
