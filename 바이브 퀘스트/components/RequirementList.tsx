'use client';

import { useState } from 'react';

interface Props {
  requirements: string[];
}

export default function RequirementList({ requirements }: Props) {
  const [checked, setChecked] = useState<boolean[]>(() =>
    requirements.map(() => false)
  );

  function toggle(i: number) {
    setChecked((prev) => {
      const next = [...prev];
      next[i] = !next[i];
      return next;
    });
  }

  const completedCount = checked.filter(Boolean).length;

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="mb-5 flex items-center justify-between">
        <h3 className="font-semibold text-zinc-800 dark:text-zinc-200">요구사항 체크리스트</h3>
        <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-sm font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
          {completedCount} / {requirements.length}
        </span>
      </div>

      {/* Progress bar */}
      <div className="mb-6 h-1.5 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700">
        <div
          className="h-full rounded-full bg-success transition-all duration-300"
          style={{ width: `${(completedCount / requirements.length) * 100}%` }}
        />
      </div>

      {/* Checklist */}
      <ul className="space-y-3">
        {requirements.map((req, i) => (
          <li key={i}>
            <button
              onClick={() => toggle(i)}
              className="flex w-full items-start gap-3 rounded-lg p-2 text-left transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-800/60"
            >
              {/* Checkbox */}
              <span
                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border-2 transition-all ${
                  checked[i]
                    ? 'border-success bg-success/20 text-success'
                    : 'border-zinc-300 dark:border-zinc-600'
                }`}
              >
                {checked[i] && (
                  <svg className="h-3 w-3" viewBox="0 0 12 12" fill="none">
                    <path
                      d="M2 6l3 3 5-5"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </span>

              {/* Label */}
              <span
                className={`text-sm leading-relaxed ${
                  checked[i]
                    ? 'text-zinc-400 line-through dark:text-zinc-500'
                    : 'text-zinc-700 dark:text-zinc-300'
                }`}
              >
                {req}
              </span>
            </button>
          </li>
        ))}
      </ul>

      {/* Completion message */}
      {completedCount === requirements.length && (
        <div className="mt-6 rounded-lg border border-success/30 bg-success/10 p-4 text-center">
          <p className="text-sm font-semibold text-success">
            🎉 모든 요구사항 완료! 제출할 준비가 됐어요.
          </p>
        </div>
      )}
    </div>
  );
}
