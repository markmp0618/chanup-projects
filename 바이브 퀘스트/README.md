# VibeQuest

VibeQuest is a Next.js MVP for turning AI-assisted React practice into a small quest loop. Pick a quest, ask Claude to help build a component, watch code get extracted into a live preview, then submit for a grade, XP, and a badge saved in localStorage.

## Stack

- Next.js 14 App Router
- TypeScript
- Tailwind CSS with class-based dark mode
- Anthropic Messages streaming API
- Sandpack React preview
- localStorage progress persistence

## Setup

Create `.env.local` with:

```bash
ANTHROPIC_API_KEY=
ANTHROPIC_MODEL=claude-sonnet-4-6
```

Install and run:

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Core Flows

- `/` shows the six seeded quests grouped by difficulty.
- `/quest/[id]` provides chat, code, preview, and requirements tabs.
- `/profile` shows XP, level, and earned badges.
- `/gallery` shows completed quest previews saved on this browser.

## Verification

```bash
npm run lint
npx tsc --noEmit
```

For the full AI flow, run the dev server with a valid Anthropic key and submit one quest from `/quest/counter`.
