'use client';

import {
  SandpackConsole,
  SandpackPreview,
  SandpackProvider,
} from '@codesandbox/sandpack-react';

interface Props {
  code: string;
  compact?: boolean;
}

export default function LivePreview({ code, compact = false }: Props) {
  if (!code.trim()) {
    return (
      <div className="flex h-[420px] flex-col items-center justify-center rounded-xl border border-dashed border-zinc-300 bg-zinc-50 text-center dark:border-zinc-700 dark:bg-zinc-900/30">
        <p className="text-3xl">👁</p>
        <p className="mt-3 font-semibold text-zinc-700 dark:text-zinc-300">
          AI에게 만들어달라고 해보세요.
        </p>
        <p className="mt-1 text-sm text-zinc-400 dark:text-zinc-500">
          추출된 코드가 생기면 실시간 미리보기가 열립니다.
        </p>
      </div>
    );
  }

  return (
    <SandpackProvider
      template="react"
      files={{
        '/App.js': {
          code,
          active: true,
        },
      }}
      options={{
        recompileMode: 'delayed',
        recompileDelay: 500,
      }}
    >
      <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        <SandpackPreview
          showNavigator={false}
          showRefreshButton={!compact}
          className={compact ? 'h-56' : 'h-[420px]'}
        />
        {!compact && (
          <SandpackConsole
            className="max-h-40 border-t border-zinc-200 dark:border-zinc-800"
            showHeader={false}
          />
        )}
      </div>
    </SandpackProvider>
  );
}
