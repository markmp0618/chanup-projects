'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useRef, useState } from 'react';
import Navbar from '@/components/Navbar';
import Timer from '@/components/Timer';
import RequirementList from '@/components/RequirementList';
import ChatPanel from '@/components/ChatPanel';
import CodeViewer from '@/components/CodeViewer';
import BadgeCard from '@/components/BadgeCard';
import ErrorBoundary from '@/components/ErrorBoundary';
import { useGameDispatch } from '@/context/GameContext';
import { computeScore, gradeFor } from '@/lib/scoring';
import type { CompletedQuest, Difficulty, Message, Quest } from '@/lib/types';

const LivePreview = dynamic(() => import('@/components/LivePreview'), {
  ssr: false,
  loading: () => (
    <div className="flex h-[420px] items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 text-sm text-zinc-400 dark:border-zinc-800 dark:bg-zinc-900">
      미리보기를 불러오는 중...
    </div>
  ),
});

type Status = 'running' | 'submitted' | 'expired';
type Tab = 'chat' | 'code' | 'preview' | 'requirements';

const TABS: { key: Tab; label: string; icon: string }[] = [
  { key: 'chat', label: '채팅', icon: '💬' },
  { key: 'code', label: '코드', icon: '</>' },
  { key: 'preview', label: '미리보기', icon: '👁' },
  { key: 'requirements', label: '요구사항', icon: '✅' },
];

const DIFFICULTY_BADGE: Record<Difficulty, { label: string; cls: string }> = {
  easy: { label: '쉬움', cls: 'bg-success/20 text-success border-success/30' },
  medium: { label: '보통', cls: 'bg-warning/20 text-warning border-warning/30' },
  hard: { label: '어려움', cls: 'bg-danger/20 text-danger border-danger/30' },
};

interface Props {
  quest: Quest;
}

export default function QuestPlayClient({ quest }: Props) {
  const dispatch = useGameDispatch();
  const [status, setStatus] = useState<Status>('running');
  const [activeTab, setActiveTab] = useState<Tab>('chat');
  const [timeRemaining, setTimeRemaining] = useState(quest.timeLimit);
  const [messages, setMessages] = useState<Message[]>([]);
  const [code, setCode] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [completion, setCompletion] = useState<CompletedQuest | null>(null);
  const completedRef = useRef(false);

  const diff = DIFFICULTY_BADGE[quest.difficulty];
  const isRunning = status === 'running';

  function completeQuest(remaining: number, nextStatus: Status) {
    if (completedRef.current) return;
    completedRef.current = true;

    const score = computeScore(remaining, quest.timeLimit);
    const entry: CompletedQuest = {
      questId: quest.id,
      completedAt: Date.now(),
      timeRemaining: remaining,
      score,
      grade: gradeFor(score),
      xpEarned: quest.xp,
      code,
    };

    dispatch({ type: 'COMPLETE_QUEST', payload: entry });
    setCompletion(entry);
    setStatus(nextStatus);
  }

  function handleExpire() {
    completeQuest(0, 'expired');
  }

  function handleSubmit() {
    completeQuest(timeRemaining, 'submitted');
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <div className="border-b border-zinc-200 bg-zinc-50 px-4 py-4 dark:border-zinc-800 dark:bg-zinc-900/50">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <div className="mb-1.5 flex flex-wrap items-center gap-2">
              <Link
                href="/"
                className="text-sm text-zinc-400 transition-colors hover:text-zinc-600 dark:hover:text-zinc-200"
              >
                ← 목록
              </Link>
              <span className={`rounded-full border px-2 py-0.5 text-xs font-medium ${diff.cls}`}>
                {diff.label}
              </span>
              <span className="text-xs font-semibold text-yellow-500 dark:text-yellow-400">
                ⭐ {quest.xp} XP
              </span>
            </div>
            <h1 className="truncate text-xl font-bold text-zinc-900 dark:text-zinc-100">
              {quest.title}
            </h1>
            <p className="mt-0.5 truncate text-sm text-zinc-500 dark:text-zinc-400">
              {quest.description}
            </p>
          </div>

          <Timer
            totalSeconds={quest.timeLimit}
            running={isRunning}
            onExpire={handleExpire}
            onTick={setTimeRemaining}
          />
        </div>
      </div>

      <div className="border-b border-zinc-200 bg-white px-4 dark:border-zinc-800 dark:bg-zinc-950">
        <div className="mx-auto flex max-w-6xl gap-1 overflow-x-auto">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex shrink-0 items-center gap-1.5 border-b-2 px-3 py-3 text-sm font-medium transition-colors sm:px-4 ${
                activeTab === tab.key
                  ? 'border-primary text-primary'
                  : 'border-transparent text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200'
              }`}
            >
              <span className="text-base leading-none">{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        <div className="mx-auto max-w-6xl px-4 py-6">
          {completion && (
            <div className="mb-6">
              <BadgeCard quest={quest} completion={completion} />
            </div>
          )}

          {status === 'expired' && (
            <div className="mb-6 flex flex-col gap-3 rounded-xl border border-danger/30 bg-danger/10 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-semibold text-danger">⏰ 시간이 초과되었습니다.</p>
                <p className="mt-0.5 text-sm text-zinc-500 dark:text-zinc-400">
                  C 등급으로 자동 제출됐어요. 다음에는 조금 더 빠르게 도전해봐요.
                </p>
              </div>
              <Link
                href="/"
                className="w-fit rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
              >
                다른 퀘스트 보기
              </Link>
            </div>
          )}

          {activeTab === 'chat' && (
            <ChatPanel
              quest={quest}
              messages={messages}
              disabled={!isRunning}
              onMessagesChange={setMessages}
              onCodeUpdate={setCode}
              onStreamingChange={setIsStreaming}
            />
          )}

          {activeTab === 'code' && <CodeViewer code={code} />}

          {activeTab === 'preview' && (
            <ErrorBoundary>
              <LivePreview code={code} />
            </ErrorBoundary>
          )}

          {activeTab === 'requirements' && (
            <RequirementList requirements={quest.requirements} />
          )}
        </div>
      </div>

      <div className="border-t border-zinc-200 bg-white px-4 py-3 dark:border-zinc-800 dark:bg-zinc-950">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-zinc-400 dark:text-zinc-500">
            {isRunning
              ? `남은 시간: ${Math.floor(timeRemaining / 60)}분 ${timeRemaining % 60}초`
              : status === 'expired'
              ? '시간 초과로 자동 제출됨'
              : '퀘스트 완료'}
          </p>

          <button
            disabled={isStreaming || status !== 'running'}
            onClick={handleSubmit}
            className={`rounded-lg px-5 py-2.5 text-sm font-semibold transition-all ${
              isStreaming || status !== 'running'
                ? 'cursor-not-allowed bg-zinc-200 text-zinc-400 dark:bg-zinc-800 dark:text-zinc-600'
                : 'bg-primary text-white hover:bg-primary/90 active:scale-95'
            }`}
          >
            {isStreaming
              ? 'AI 응답 대기 중'
              : status === 'submitted'
              ? '✓ 제출 완료'
              : '퀘스트 제출하기'}
          </button>
        </div>
      </div>
    </div>
  );
}
