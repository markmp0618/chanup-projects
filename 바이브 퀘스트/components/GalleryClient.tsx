'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import ErrorBoundary from '@/components/ErrorBoundary';
import { useGame } from '@/context/GameContext';
import { getQuestById } from '@/lib/quests';

const LivePreview = dynamic(() => import('@/components/LivePreview'), {
  ssr: false,
  loading: () => (
    <div className="flex h-56 items-center justify-center rounded-lg bg-zinc-100 text-sm text-zinc-400 dark:bg-zinc-800">
      미리보기 로딩 중...
    </div>
  ),
});

export default function GalleryClient() {
  const { hydrated, completedQuests } = useGame();

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
            내 갤러리
          </h1>
          <p className="mt-2 text-zinc-500 dark:text-zinc-400">
            완료한 퀘스트와 생성한 컴포넌트를 모아봅니다.
          </p>
        </div>

        {!hydrated ? (
          <div className="grid gap-5 md:grid-cols-2">
            {[0, 1].map((i) => (
              <div
                key={i}
                className="h-80 animate-pulse rounded-xl bg-zinc-200 dark:bg-zinc-800"
              />
            ))}
          </div>
        ) : completedQuests.length === 0 ? (
          <div className="rounded-xl border border-dashed border-zinc-300 p-10 text-center dark:border-zinc-700">
            <p className="font-semibold text-zinc-700 dark:text-zinc-300">
              아직 완료한 퀘스트가 없어요.
            </p>
            <p className="mt-1 text-sm text-zinc-400 dark:text-zinc-500">
              퀘스트를 제출하면 이곳에 미리보기가 쌓입니다.
            </p>
            <Link
              href="/"
              className="mt-4 inline-flex rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white"
            >
              퀘스트 둘러보기
            </Link>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {completedQuests.map((completion) => {
              const quest = getQuestById(completion.questId);
              if (!quest) return null;

              return (
                <article
                  key={`${completion.questId}-${completion.completedAt}`}
                  className="overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900"
                >
                  <ErrorBoundary>
                    <LivePreview code={completion.code} compact />
                  </ErrorBoundary>
                  <div className="p-4">
                    <div className="mb-2 flex items-start justify-between gap-3">
                      <div>
                        <h2 className="font-semibold text-zinc-900 dark:text-zinc-100">
                          {quest.title}
                        </h2>
                        <p className="text-sm text-zinc-400">
                          {new Date(completion.completedAt).toLocaleString()}
                        </p>
                      </div>
                      <span className="rounded-lg bg-primary/10 px-3 py-1 text-lg font-black text-primary">
                        {completion.grade}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2 text-sm text-zinc-500 dark:text-zinc-400">
                      <span>{completion.xpEarned} XP</span>
                      <span>점수 {completion.score}</span>
                      <span>남은 시간 {completion.timeRemaining}초</span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
