'use client';

import Navbar from '@/components/Navbar';
import QuestCard from '@/components/QuestCard';
import { QUESTS } from '@/lib/quests';
import { useGame } from '@/context/GameContext';
import type { Difficulty } from '@/lib/types';

const SECTIONS: { key: Difficulty; icon: string; label: string }[] = [
  { key: 'easy', icon: '🟢', label: '쉬움' },
  { key: 'medium', icon: '🟡', label: '보통' },
  { key: 'hard', icon: '🔴', label: '어려움' },
];

export default function HomePage() {
  const { completedQuests } = useGame();
  const completedIds = new Set(completedQuests.map((c) => c.questId));

  return (
    <div className="min-h-screen">
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 py-12">
        {/* Hero */}
        <div className="mb-14 text-center">
          <h1 className="mb-3 text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 sm:text-5xl">
            바이브 코딩을{' '}
            <span className="text-primary">게임처럼</span>
          </h1>
          <p className="text-lg text-zinc-500 dark:text-zinc-400">
            AI 코파일럿과 함께 퀘스트를 완성하고 배지를 모으세요
          </p>
        </div>

        {/* Difficulty sections */}
        <div className="space-y-12">
          {SECTIONS.map(({ key, icon, label }) => {
            const quests = QUESTS.filter((q) => q.difficulty === key);
            const completedCount = quests.filter((q) => completedIds.has(q.id)).length;

            return (
              <section key={key}>
                <div className="mb-5 flex items-center gap-2">
                  <h2 className="flex items-center gap-2 text-lg font-semibold text-zinc-800 dark:text-zinc-200">
                    <span>{icon}</span>
                    <span>{label}</span>
                  </h2>
                  <span className="text-sm text-zinc-400 dark:text-zinc-500">
                    {completedCount}/{quests.length} 완료
                  </span>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {quests.map((quest) => (
                    <QuestCard
                      key={quest.id}
                      quest={quest}
                      isCompleted={completedIds.has(quest.id)}
                    />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      </main>
    </div>
  );
}
