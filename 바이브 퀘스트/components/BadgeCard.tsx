'use client';

import { useRef, useState } from 'react';
import html2canvas from 'html2canvas';
import type { CompletedQuest, Quest } from '@/lib/types';
import { GRADE_LABELS } from '@/lib/scoring';

interface Props {
  quest: Quest;
  completion: CompletedQuest;
}

function formatDuration(seconds: number): string {
  const mm = Math.floor(seconds / 60);
  const ss = seconds % 60;
  return `${mm}분 ${ss}초`;
}

function filenameFor(quest: Quest) {
  return `vibequest-${quest.id}-badge.png`;
}

export default function BadgeCard({ quest, completion }: Props) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const elapsed = Math.max(0, quest.timeLimit - completion.timeRemaining);
  const shareText = `VibeQuest에서 ${quest.title} 퀘스트를 ${completion.grade} 등급으로 완료했어요.`;

  async function renderBlob(): Promise<Blob | null> {
    if (!cardRef.current) return null;
    const canvas = await html2canvas(cardRef.current, {
      backgroundColor: null,
      scale: 2,
    });

    return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  }

  async function downloadBadge() {
    const blob = await renderBlob();
    if (!blob) return;

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filenameFor(quest);
    a.click();
    URL.revokeObjectURL(url);
    setNotice('이미지를 다운로드했어요.');
  }

  async function shareBadge() {
    const blob = await renderBlob();
    const file = blob
      ? new File([blob], filenameFor(quest), { type: 'image/png' })
      : null;

    try {
      if (
        file &&
        navigator.share &&
        (!navigator.canShare || navigator.canShare({ files: [file] }))
      ) {
        await navigator.share({
          title: 'VibeQuest 배지',
          text: shareText,
          files: [file],
        });
        setNotice('공유를 열었어요.');
        return;
      }

      await navigator.clipboard.writeText(shareText);
      setNotice('공유 문구를 클립보드에 복사했어요.');
    } catch {
      setNotice('공유를 완료하지 못했어요.');
    }
  }

  return (
    <div className="space-y-4">
      <div
        ref={cardRef}
        className="overflow-hidden rounded-xl border border-primary/30 bg-white shadow-sm dark:border-primary/40 dark:bg-zinc-900"
      >
        <div className="bg-primary px-5 py-4 text-white">
          <p className="text-sm font-medium opacity-90">VibeQuest Badge</p>
          <h2 className="mt-1 text-xl font-bold">{quest.title}</h2>
        </div>
        <div className="grid gap-4 p-5 sm:grid-cols-[auto_1fr]">
          <div className="flex h-28 w-28 items-center justify-center rounded-xl bg-primary/10 text-6xl font-black text-primary">
            {completion.grade}
          </div>
          <div className="min-w-0">
            <p className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
              {GRADE_LABELS[completion.grade]}
            </p>
            <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-zinc-400">획득 XP</dt>
                <dd className="font-semibold text-zinc-900 dark:text-zinc-100">
                  {completion.xpEarned} XP
                </dd>
              </div>
              <div>
                <dt className="text-zinc-400">점수</dt>
                <dd className="font-semibold text-zinc-900 dark:text-zinc-100">
                  {completion.score}
                </dd>
              </div>
              <div>
                <dt className="text-zinc-400">소요 시간</dt>
                <dd className="font-semibold text-zinc-900 dark:text-zinc-100">
                  {formatDuration(elapsed)}
                </dd>
              </div>
              <div>
                <dt className="text-zinc-400">완료 일시</dt>
                <dd className="font-semibold text-zinc-900 dark:text-zinc-100">
                  {new Date(completion.completedAt).toLocaleDateString()}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => void downloadBadge()}
          className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-primary/90"
        >
          이미지 다운로드
        </button>
        <button
          type="button"
          onClick={() => void shareBadge()}
          className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-semibold text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
        >
          공유
        </button>
        {notice && (
          <span className="self-center text-sm text-zinc-500 dark:text-zinc-400">
            {notice}
          </span>
        )}
      </div>
    </div>
  );
}
