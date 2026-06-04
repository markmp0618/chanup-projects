# VibeQuest — 구현 계획

## Context

VibeQuest는 "바이브 코딩을 게임처럼" 만드는 퀘스트 기반 코딩 플랫폼이다. 비전공 개발자 지망생/바이브 코더가 "만들다 포기"하는 문제를 해결하기 위해, 제한 시간 안에 AI 코파일럿(Claude)과 함께 React 컴포넌트를 완성하면 등급·XP·배지를 받는 게임 루프를 제공한다.

작업 디렉토리는 비어 있다(greenfield). Next.js 14 App Router로 처음부터 빌드하며, MVP는 인증/DB 없이 localStorage만으로 동작한다. 핵심 차별점은 **AI 응답에서 코드를 자동 추출 → Sandpack으로 실시간 렌더링**하는 흐름이다.

## 사용자 결정 사항

| 결정 | 값 |
|---|---|
| Claude 모델 | `claude-sonnet-4-6` (env `ANTHROPIC_MODEL`로 핀) |
| Gallery 범위 | localStorage 기반, "내 갤러리"로 카피 변경 (v2에서 Supabase 공개화) |
| 공유 기능 | `html2canvas` PNG 다운로드 + Web Share API + 클립보드 fallback |
| 다크 모드 | 기본 다크, 토글로 라이트 전환 (`darkMode: 'class'`) |

## 기술 스택

- **Next.js 14 App Router** + TypeScript + Tailwind (dark mode `class` 전략)
- **`@anthropic-ai/sdk`** — Route Handler `/api/chat`, Node 런타임, 스트리밍
- **`@codesandbox/sandpack-react`** — `next/dynamic({ ssr: false })`로만 로드
- **`html2canvas`** — 배지 카드 이미지 다운로드용
- **React Context + useReducer** — 전역 상태(XP, 완료 퀘스트)
- **localStorage** — 진행률 영속화, SSR-safe 2-effect 패턴

## 폴더 구조

```
app/
  layout.tsx              # GameProvider 마운트, 폰트, 다크 클래스 초기화
  page.tsx                # 퀘스트 목록
  quest/[id]/page.tsx     # Server: 퀘스트 조회 → QuestPlayClient
  profile/page.tsx        # Server shell → ProfileClient
  gallery/page.tsx        # "내 갤러리" — 본인 완료 기록만
  api/chat/route.ts       # Claude 스트리밍 프록시 (Node 런타임)
components/
  Navbar.tsx              # XP/레벨 표시, 다크 토글
  QuestCard.tsx           # 목록 카드
  QuestPlayClient.tsx     # 플레이 페이지 컨테이너 (탭 전환 + 상태)
  Timer.tsx               # endsAt 타임스탬프 기반 (drift-free)
  ChatPanel.tsx           # 스트리밍 fetch + 코드 추출
  CodeViewer.tsx          # 읽기 전용 코드 뷰어
  LivePreview.tsx         # Sandpack 래퍼 ('use client')
  RequirementList.tsx     # 체크리스트
  BadgeCard.tsx           # 결과 배지 + 다운로드/공유 버튼
  ProfileClient.tsx       # 프로필 (use useGame)
  ErrorBoundary.tsx       # Sandpack 보호용
lib/
  types.ts                # 모든 타입 (Quest, CompletedQuest, UserProgress, Message, GameAction, Grade, Difficulty)
  quests.ts               # 시드 6개 (counter, profile-card, weather-card, calculator, todo, pomodoro)
  scoring.ts              # computeScore, gradeFor
  levels.ts               # getLevel (100/350/850 임계값)
  storage.ts              # SSR-safe localStorage 래퍼 (version: 1)
  extractCode.ts          # ```jsx 블록 파싱 (마지막 fence를 진실로)
context/
  GameContext.tsx         # Provider + reducer (HYDRATE | COMPLETE_QUEST | RESET)
.env.local                # ANTHROPIC_API_KEY, ANTHROPIC_MODEL=claude-sonnet-4-6
tailwind.config.ts        # 컬러 팔레트, 폰트, darkMode: 'class'
```

## 빌드 순서 (단계별 실행)

각 단계 종료 시 `npm run dev`가 실행 가능한 상태를 유지한다.

### Step 1 — 프로젝트 스캐폴드
- `npx create-next-app@latest . --ts --tailwind --app --import-alias "@/*"` (src dir 없이)
- 의존성: `@anthropic-ai/sdk`, `@codesandbox/sandpack-react`, `html2canvas`
- `app/layout.tsx`: `next/font/google`로 DM Sans + JetBrains Mono, `<html className="dark">` (기본 다크)
- `tailwind.config.ts`: primary `#7F77DD`, success `#0F6E56`, warning `#BA7517`, danger `#E24B4A`, `darkMode: 'class'`, 폰트 패밀리 추가
- `.env.local`: `ANTHROPIC_API_KEY=`, `ANTHROPIC_MODEL=claude-sonnet-4-6`
- `.gitignore`에 `.env.local` 포함 확인

### Step 2 — 타입·데이터·헬퍼 (UI 0)
- `lib/types.ts` — `Difficulty`, `Quest`, `Grade`, `CompletedQuest`, `UserProgress`, `Message`, `GameAction`
- `lib/quests.ts` — `QUESTS: Quest[]` 6개 시드 (난이도별 2개씩). 각 퀘스트의 `systemPrompt`에 다음 명시: React 함수형 + Hooks, Tailwind만, **단일 `export default` 컴포넌트**, 외부 import 금지, 한국어 친근 톤, ` ```jsx ` 블록으로 코드 감싸기
- `lib/scoring.ts` — `computeScore(remaining, total) = (remaining/total)*100`, `gradeFor(score)` S(80+)/A(60+)/B(40+)/C
- `lib/levels.ts` — `getLevel(xp)` 100/350/850 임계값
- `lib/storage.ts` — `loadProgress`, `saveProgress`, `clearProgress`. `typeof window` 가드 + `try/catch` + `version: 1` 필드
- `lib/extractCode.ts` — `/```(?:jsx|tsx|js|javascript|react)?\s*\n([\s\S]*?)```/g`로 매치, **마지막 완성된 fence**를 반환. 미완성 fence(닫힘 없음)는 부분 코드로 fallback

### Step 3 — GameContext + Provider
- `context/GameContext.tsx`: `'use client'`, `useReducer` with actions `HYDRATE | COMPLETE_QUEST | RESET`
- 초기 상태는 빈 값 (`xp: 0, completedQuests: [], level: 1, hydrated: false`) — localStorage를 initializer에서 읽지 말 것 (hydration mismatch 방지)
- `useEffect(() => { dispatch({ type: 'HYDRATE', payload: loadProgress() }) }, [])`
- 두 번째 `useEffect`로 state 변화 시 `saveProgress` (단, `hydrated === true`일 때만)
- `app/layout.tsx`에서 `<GameProvider>{children}</GameProvider>` 마운트 (layout은 Server Component 유지 가능)

### Step 4 — Navbar + 메인 페이지 (`/`)
- `components/Navbar.tsx` ('use client'): `useGame()`로 XP/레벨 표시, `hydrated` false면 스켈레톤. 다크 토글 버튼 (`document.documentElement.classList.toggle('dark')`, 선택값 localStorage `vibequest:theme`에 저장)
- `components/QuestCard.tsx`: 난이도 배지 색상(easy=success, medium=warning, hard=danger), XP, 시간, 완료 시 "COMPLETED" 오버레이, `Link href={'/quest/${id}'}`
- `app/page.tsx`: Navbar + 난이도별 그룹화된 카드 그리드

### Step 5 — Claude 스트리밍 API Route
- `app/api/chat/route.ts`: `export const runtime = 'nodejs'`
- POST body: `{ messages: Message[], systemPrompt: string }`
- `client.messages.stream({ model: process.env.ANTHROPIC_MODEL, max_tokens: 4096, system, messages })`
- `ReadableStream`으로 브릿지, `text` 이벤트마다 `controller.enqueue`
- 응답 헤더: `Content-Type: text/plain; charset=utf-8`, `Cache-Control: no-store`, `X-Accel-Buffering: no`
- curl로 단독 검증

### Step 6 — 퀘스트 플레이 페이지 + Timer + 탭 셸
- `app/quest/[id]/page.tsx` (Server): `QUESTS`에서 조회, 없으면 `notFound()`, `<QuestPlayClient quest={quest} />` 렌더
- `components/QuestPlayClient.tsx` ('use client'): 로컬 state `messages`, `code`, `timeRemaining`, `status: 'idle' | 'running' | 'submitted' | 'expired'`, `activeTab`. 탭 4개 셸(Chat / Code / Preview / Requirements) — 일단 placeholder
- `components/Timer.tsx`: `endsAt` ref 기반(drift-free), `setInterval(1000)` + cleanup, `Math.max(0, Math.ceil((endsAt - Date.now())/1000))`. 0 도달 시 `firedRef`로 중복 방지하며 `onExpire` 1회 호출. 진행률 바 색상: 50%↑ 초록, 25~50% 노랑, <25% 빨강(pulse)
- `components/RequirementList.tsx`: 체크박스 UI, `quest.requirements`를 받아 로컬 체크 상태 관리

### Step 7 — ChatPanel + 코드 추출
- `components/ChatPanel.tsx` ('use client'): 입력창, "스타터 프롬프트" 버튼(`quest.starterPrompt` 즉시 전송), 메시지 목록
- `fetch('/api/chat', { method: 'POST', body })` → `response.body!.getReader()` 루프, `TextDecoder().decode(value, { stream: true })`로 청크 파싱, `streamingText` state에 누적
- 청크마다 `extractCode(streamingText)` 호출, 마지막 완성 fence가 바뀌면 `props.onCodeUpdate(code)` (Sandpack 스래싱 방지)
- 스트리밍 중 Submit 버튼 disable
- `components/CodeViewer.tsx`: `<pre><code className="font-mono">` (구문 강조는 v2)

### Step 8 — Sandpack 라이브 프리뷰
- `components/LivePreview.tsx` ('use client'): `<SandpackProvider template="react" files={{ '/App.js': { code, active: true } }}>` + `<SandpackPreview />` + `<SandpackConsole />` (접힘 기본)
- `QuestPlayClient`에서 `dynamic(() => import('@/components/LivePreview'), { ssr: false, loading: () => <Skeleton /> })`
- `code`가 빈 문자열이면 Sandpack 마운트하지 말고 "AI에게 만들어달라고 해보세요" placeholder 표시 (번들 절약)
- `components/ErrorBoundary.tsx`(class component)로 LivePreview 래핑

### Step 9 — Submit + Scoring + BadgeCard
- "퀘스트 제출" 버튼: 타이머 정지 → `computeScore` + `gradeFor` → `dispatch({ type: 'COMPLETE_QUEST', payload: {...} })` → status `'submitted'`
- `components/BadgeCard.tsx`: 퀘스트명 + 등급(큰 글자) + XP + 소요시간. 두 버튼:
  - **이미지 다운로드**: `html2canvas(cardRef.current).then(canvas => canvas.toBlob(blob => download))`
  - **공유**: `navigator.share` 가능하면 `share({ title, text, files: [pngFile] })`, 불가능하면 텍스트 클립보드 복사 fallback
- 시간 만료 시 자동으로 `remaining=0`, grade C로 dispatch

### Step 10 — Profile + 내 갤러리 + 폴리시
- `app/profile/page.tsx` (Server shell) + `components/ProfileClient.tsx`: 총 XP, 레벨, 완료 배지 그리드. `!hydrated`면 스켈레톤
- `app/gallery/page.tsx`: "내 갤러리" 카피, 본인 완료 기록을 카드 그리드로. 각 카드는 작은 LivePreview(코드 미리보기) + 배지 정보. 빈 상태("아직 완료한 퀘스트가 없어요")
- 폴리시: 다크/라이트 QA, 375px 모바일 (4탭 → 모바일에서는 위아래 스택), 빈 상태, 로딩 상태, 스트리밍 중 Submit disable, README 작성

## 주요 리스크 & 대응

1. **모델 ID 검증** — `claude-sonnet-4-6` 호출이 404면 Anthropic 콘솔에서 정확한 ID 확인. `ANTHROPIC_MODEL` env로 핀했으므로 코드 변경 없이 교체 가능
2. **Sandpack 번들 크기** — 수백 KB. `next/dynamic({ ssr: false })` 필수, code가 비어 있으면 마운트 자체를 막을 것. `next build`에서 first-load JS 모니터링
3. **Hydration mismatch** — Navbar의 XP/레벨, Profile, Gallery 모두 `hydrated === false`일 때 스켈레톤 렌더 (서버는 0, 클라이언트는 250 이런 케이스 차단)
4. **타이머 드리프트** — 백그라운드 탭 throttling 대비 `endsAt` 타임스탬프 기반(setInterval 카운트다운 X)
5. **Vercel 함수 시간 제한** — Hobby은 함수당 ~10s. Node 런타임 사용 + `max_tokens: 4096`으로 응답 길이 제한. Pro면 더 길게 가능
6. **코드 추출 fragility** — Claude가 ` ```js`, ` ```react`, 언어 태그 없음 등 다양한 형태 emit. regex tolerant + **마지막 fence를 진실로**
7. **외부 import 거부** — 시스템 프롬프트로 명시 금지. Sandpack 콘솔에 에러 노출되므로 catastrophic은 아님
8. **localStorage 손상** — `JSON.parse` try/catch, 실패 시 fresh user 취급. `version: 1` 필드로 향후 마이그레이션 여지
9. **"공개 갤러리" 카피** — 인증 없으면 본인 데이터만 보임. UI 카피를 "내 갤러리"로 변경하여 오해 방지
10. **모바일 4탭 + Sandpack** — 375px에서 좁음. Tailwind responsive로 모바일은 세로 스택 레이아웃

## 외부 참고 문서

- Anthropic 스트리밍: https://docs.anthropic.com/en/api/messages-streaming
- Anthropic 모델 ID 확인: https://docs.anthropic.com/en/docs/about-claude/models
- Next.js Route Handler 스트리밍: https://nextjs.org/docs/app/building-your-application/routing/route-handlers#streaming
- Sandpack React: https://sandpack.codesandbox.io/docs/getting-started/usage
- Sandpack `files` prop: https://sandpack.codesandbox.io/docs/getting-started/custom-content
- `next/dynamic` ssr false: https://nextjs.org/docs/app/api-reference/functions/dynamic-imports
- Tailwind dark mode: https://tailwindcss.com/docs/dark-mode

## 검증 (Verification)

각 Step 완료 시 점진적으로 검증:

- **Step 1 후**: `npm run dev` → http://localhost:3000 에 빈 Next.js 기본 페이지가 다크 테마로 뜸
- **Step 4 후**: `/`에서 6개 퀘스트 카드 확인. 카드 클릭 시 `/quest/[id]`로 이동(404 정상 — Step 6에서 채워짐)
- **Step 5 후**: `curl -N -X POST http://localhost:3000/api/chat -H 'content-type: application/json' -d '{"messages":[{"role":"user","content":"hi"}],"systemPrompt":"한 단어로 답해"}'` → 토큰이 스트리밍으로 출력
- **Step 6 후**: `/quest/counter` 진입 → 타이머가 1초씩 감소, 50%/25% 임계에서 색상 변화, 4탭 전환 동작
- **Step 7 후**: 채팅에 "카운터 만들어줘" 입력 → 토큰 스트리밍 보임 → Code 탭에 추출된 jsx 표시
- **Step 8 후**: Preview 탭에 카운터 컴포넌트 실제 렌더링 + 버튼 클릭 동작
- **Step 9 후**: Submit → 등급 화면 → 새로고침해도 Profile에 XP 유지(localStorage 영속화 확인)
- **Step 10 후**:
  - 다크/라이트 토글 동작 + 새로고침 후 유지
  - 크롬 DevTools 모바일 뷰(375px)에서 모든 페이지 깨짐 없음
  - Profile/Gallery 빈 상태 카피 표시
  - `next build` 성공 + first-load JS 사이즈 확인
- **배포 검증**: Vercel에 환경변수 2개(`ANTHROPIC_API_KEY`, `ANTHROPIC_MODEL`) 세팅 후 배포 → 프로덕션에서 전체 흐름 1회 실행

## 핵심 파일 (가장 먼저 잠가야 할 계약 파일)

- `c:\Users\markm\Desktop\창업\바이브 퀘스트\lib\types.ts`
- `c:\Users\markm\Desktop\창업\바이브 퀘스트\lib\quests.ts`
- `c:\Users\markm\Desktop\창업\바이브 퀘스트\context\GameContext.tsx`
- `c:\Users\markm\Desktop\창업\바이브 퀘스트\app\api\chat\route.ts`
- `c:\Users\markm\Desktop\창업\바이브 퀘스트\components\QuestPlayClient.tsx`

## MVP 제외 (v2 이후)

Supabase Auth/PostgreSQL, 진짜 공개 갤러리, 소셜(좋아요/팔로우), AI 퀘스트 자동 생성, 멀티플레이어, 글로벌 랭킹, 결제, 마켓플레이스. 시스템 프롬프트 단어 추가 정도의 작은 변경은 v1 폴리시 단계에서 가능.
