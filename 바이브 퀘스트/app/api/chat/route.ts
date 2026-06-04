import { NextRequest } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import type { Message } from '@/lib/types';

export const runtime = 'nodejs';

interface ChatBody {
  messages: Message[];
  systemPrompt: string;
}

export async function POST(req: NextRequest) {
  const apiKey = process.env.ANTHROPIC_API_KEY;

  if (!apiKey) {
    return new Response('ANTHROPIC_API_KEY is not configured', { status: 500 });
  }

  let body: ChatBody;
  try {
    body = (await req.json()) as ChatBody;
  } catch {
    return new Response('Invalid JSON body', { status: 400 });
  }

  const { messages, systemPrompt } = body;

  if (!Array.isArray(messages) || typeof systemPrompt !== 'string' || !systemPrompt.trim()) {
    return new Response('Missing or invalid messages / systemPrompt', { status: 400 });
  }

  const stream = new ReadableStream({
    async start(controller) {
      try {
        const client = new Anthropic({ apiKey });
        const sdkStream = client.messages.stream({
          model: process.env.ANTHROPIC_MODEL ?? 'claude-sonnet-4-6',
          max_tokens: 4096,
          system: systemPrompt,
          messages: messages.map((m) => ({ role: m.role, content: m.content })),
        });

        for await (const event of sdkStream) {
          if (
            event.type === 'content_block_delta' &&
            event.delta.type === 'text_delta'
          ) {
            controller.enqueue(new TextEncoder().encode(event.delta.text));
          }
        }

        controller.close();
      } catch (err) {
        controller.error(err);
      }
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store, no-transform',
      'X-Accel-Buffering': 'no',
    },
  });
}
