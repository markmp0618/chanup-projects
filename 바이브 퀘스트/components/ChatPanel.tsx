'use client';

import { FormEvent, useRef, useState } from 'react';
import type { Message, Quest } from '@/lib/types';
import { extractCode } from '@/lib/extractCode';

interface Props {
  quest: Quest;
  messages: Message[];
  disabled?: boolean;
  onMessagesChange: (messages: Message[]) => void;
  onCodeUpdate: (code: string) => void;
  onStreamingChange: (streaming: boolean) => void;
}

export default function ChatPanel({
  quest,
  messages,
  disabled = false,
  onMessagesChange,
  onCodeUpdate,
  onStreamingChange,
}: Props) {
  const [input, setInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const lastCodeRef = useRef('');

  async function sendPrompt(prompt: string) {
    const trimmed = prompt.trim();
    if (!trimmed || disabled || isStreaming) return;

    const userMessage: Message = { role: 'user', content: trimmed };
    const apiMessages = [...messages, userMessage];
    const assistantIndex = apiMessages.length;
    let streamingText = '';

    setInput('');
    setError(null);
    setIsStreaming(true);
    onStreamingChange(true);
    onMessagesChange([...apiMessages, { role: 'assistant', content: '' }]);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: apiMessages,
          systemPrompt: quest.systemPrompt,
        }),
      });

      if (!response.ok || !response.body) {
        throw new Error(await response.text());
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        streamingText += decoder.decode(value, { stream: true });
        const nextMessages = [
          ...apiMessages,
          { role: 'assistant' as const, content: streamingText },
        ];
        onMessagesChange(nextMessages);

        const nextCode = extractCode(streamingText);
        if (nextCode && nextCode !== lastCodeRef.current) {
          lastCodeRef.current = nextCode;
          onCodeUpdate(nextCode);
        }
      }

      streamingText += decoder.decode();
      const finalCode = extractCode(streamingText);
      if (finalCode && finalCode !== lastCodeRef.current) {
        lastCodeRef.current = finalCode;
        onCodeUpdate(finalCode);
      }
      onMessagesChange([
        ...apiMessages,
        { role: 'assistant', content: streamingText },
      ]);
    } catch (err) {
      const message = err instanceof Error ? err.message : '채팅 요청에 실패했습니다.';
      setError(message);
      onMessagesChange([
        ...apiMessages,
        {
          role: 'assistant',
          content: `요청을 처리하지 못했어요. ${message}`,
        },
      ]);
    } finally {
      setIsStreaming(false);
      onStreamingChange(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendPrompt(input);
  }

  return (
    <div className="flex h-[560px] flex-col rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex-1 space-y-4 overflow-auto p-4">
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <p className="text-3xl">💬</p>
            <p className="mt-3 font-semibold text-zinc-700 dark:text-zinc-300">
              AI 코파일럿에게 구현을 요청하세요.
            </p>
            <p className="mt-1 max-w-md text-sm text-zinc-400 dark:text-zinc-500">
              스타터 프롬프트로 바로 시작하거나, 원하는 UI 분위기와 동작을 직접 적어보세요.
            </p>
          </div>
        ) : (
          messages.map((message, index) => (
            <div
              key={`${message.role}-${index}`}
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] whitespace-pre-wrap rounded-xl px-4 py-3 text-sm leading-relaxed ${
                  message.role === 'user'
                    ? 'bg-primary text-white'
                    : 'border border-zinc-200 bg-zinc-50 text-zinc-700 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200'
                }`}
              >
                {message.content ||
                  (message.role === 'assistant' && isStreaming && index === messages.length - 1
                    ? '생각 중...'
                    : '')}
              </div>
            </div>
          ))
        )}
      </div>

      {error && (
        <div className="border-t border-danger/20 bg-danger/10 px-4 py-2 text-sm text-danger">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="border-t border-zinc-200 p-3 dark:border-zinc-800"
      >
        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            disabled={disabled || isStreaming}
            onClick={() => void sendPrompt(quest.starterPrompt)}
            className="rounded-lg border border-zinc-300 px-3 py-2 text-sm font-medium text-zinc-600 transition-colors hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            스타터 프롬프트
          </button>
          <input
            value={input}
            disabled={disabled || isStreaming}
            onChange={(event) => setInput(event.target.value)}
            placeholder="AI에게 만들고 싶은 컴포넌트를 설명하세요"
            className="min-w-0 flex-1 rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none transition-colors placeholder:text-zinc-400 focus:border-primary disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
          />
          <button
            type="submit"
            disabled={disabled || isStreaming || !input.trim()}
            className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:bg-zinc-300 disabled:text-zinc-500 dark:disabled:bg-zinc-800"
          >
            {isStreaming ? '생성 중' : '전송'}
          </button>
        </div>
      </form>
    </div>
  );
}
