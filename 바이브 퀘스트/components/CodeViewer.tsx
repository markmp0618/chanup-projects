'use client';

interface Props {
  code: string;
}

export default function CodeViewer({ code }: Props) {
  if (!code.trim()) {
    return (
      <div className="flex h-[420px] flex-col items-center justify-center rounded-xl border border-dashed border-zinc-300 bg-zinc-50 text-center dark:border-zinc-700 dark:bg-zinc-900/30">
        <p className="text-3xl">&lt;/&gt;</p>
        <p className="mt-3 font-semibold text-zinc-700 dark:text-zinc-300">코드 뷰어</p>
        <p className="mt-1 text-sm text-zinc-400 dark:text-zinc-500">
          채팅에서 생성된 React 코드가 여기에 표시됩니다.
        </p>
      </div>
    );
  }

  return (
    <pre className="max-h-[560px] overflow-auto rounded-xl border border-zinc-800 bg-zinc-950 p-4 text-left text-sm leading-relaxed text-zinc-100 shadow-sm">
      <code className="font-mono">{code}</code>
    </pre>
  );
}
