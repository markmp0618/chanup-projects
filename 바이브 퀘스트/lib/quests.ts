import type { Quest } from './types';

function buildSystemPrompt(
  title: string,
  description: string,
  requirements: string[]
): string {
  return `당신은 VibeQuest의 AI 코파일럿입니다. 사용자가 아래 퀘스트를 완성하도록 도와주세요.

## 현재 퀘스트
- 제목: ${title}
- 설명: ${description}
- 요구사항:
${requirements.map((r, i) => `  ${i + 1}. ${r}`).join('\n')}

## 코딩 규칙 (반드시 준수)
1. React 함수형 컴포넌트 + Hooks(useState, useEffect, useRef, useCallback)만 사용
2. Tailwind CSS로만 스타일링 (인라인 style 속성 사용 금지)
3. 반드시 하나의 \`export default\` 컴포넌트로 만들기 (Sandpack 렌더링 필수)
4. React 외 외부 라이브러리 import 절대 금지 (axios, lodash, dayjs, framer-motion 등)
5. 모든 코드는 \`\`\`jsx 코드 블록으로 감싸기
6. 수정 요청 시 항상 전체 코드를 처음부터 다시 제공

## 대화 스타일
- 한국어로 친근하고 격려하는 톤으로 대화
- 코드와 함께 핵심만 간결하게 설명 (긴 설명 금지)
- 사용자가 막혔을 때 힌트를 먼저 주고, 요청 시 코드 제공`;
}

export const QUESTS: Quest[] = [
  {
    id: 'counter',
    title: '카운터 앱',
    difficulty: 'easy',
    timeLimit: 300, // 5분
    xp: 50,
    description: '버튼으로 숫자를 늘리고 줄이는 카운터 앱을 만드세요.',
    requirements: [
      '숫자를 화면 중앙에 크게 표시',
      '+ 버튼 클릭 시 숫자 1 증가',
      '- 버튼 클릭 시 숫자 1 감소 (0 이하 불가)',
      '초기화 버튼으로 0으로 리셋',
    ],
    starterPrompt:
      '카운터 앱을 만들어줘. 숫자를 크게 보여주고, + 버튼으로 늘리고 - 버튼으로 줄여. 0 이하로는 내려가지 않게 해줘. 초기화 버튼도 넣어줘.',
    systemPrompt: buildSystemPrompt(
      '카운터 앱',
      '버튼으로 숫자를 늘리고 줄이는 카운터 앱을 만드세요.',
      [
        '숫자를 화면 중앙에 크게 표시',
        '+ 버튼 클릭 시 숫자 1 증가',
        '- 버튼 클릭 시 숫자 1 감소 (0 이하 불가)',
        '초기화 버튼으로 0으로 리셋',
      ]
    ),
  },
  {
    id: 'profile-card',
    title: '프로필 카드',
    difficulty: 'easy',
    timeLimit: 480, // 8분
    xp: 75,
    description: '개발자 소개를 위한 예쁜 프로필 카드 컴포넌트를 만드세요.',
    requirements: [
      '이모지 아바타 표시',
      '이름과 직함 표시',
      '짧은 자기소개 문구 (한두 줄)',
      '소셜 링크 버튼 2개 이상 (GitHub, Twitter 등)',
      '카드 호버 시 애니메이션 효과',
    ],
    starterPrompt:
      '개발자 프로필 카드를 만들어줘. 이모지 아바타, 이름, 직함, 짧은 소개 문구, 소셜 링크 버튼이 들어가는 예쁜 카드야. 호버 효과도 넣어줘.',
    systemPrompt: buildSystemPrompt(
      '프로필 카드',
      '개발자 소개를 위한 예쁜 프로필 카드 컴포넌트를 만드세요.',
      [
        '이모지 아바타 표시',
        '이름과 직함 표시',
        '짧은 자기소개 문구 (한두 줄)',
        '소셜 링크 버튼 2개 이상 (GitHub, Twitter 등)',
        '카드 호버 시 애니메이션 효과',
      ]
    ),
  },
  {
    id: 'weather-card',
    title: '날씨 카드 UI',
    difficulty: 'medium',
    timeLimit: 720, // 12분
    xp: 120,
    description: '목업 데이터로 날씨 정보를 보여주는 카드 UI를 만드세요.',
    requirements: [
      '도시 이름 표시',
      '현재 온도 표시 (°C)',
      '날씨 상태 이모지 아이콘 (맑음, 흐림, 비 등)',
      '최고/최저 기온 표시',
      '습도와 바람 속도 정보',
    ],
    starterPrompt:
      '날씨 카드 UI를 만들어줘. 실제 API 없이 하드코딩 데이터로 만들면 돼. 도시명, 현재 온도, 날씨 이모지, 최고/최저 기온, 습도, 바람 속도를 예쁘게 보여줘.',
    systemPrompt: buildSystemPrompt(
      '날씨 카드 UI',
      '목업 데이터로 날씨 정보를 보여주는 카드 UI를 만드세요. 실제 API 연동 없이 하드코딩된 데이터를 사용합니다.',
      [
        '도시 이름 표시',
        '현재 온도 표시 (°C)',
        '날씨 상태 이모지 아이콘 (맑음, 흐림, 비 등)',
        '최고/최저 기온 표시',
        '습도와 바람 속도 정보',
      ]
    ),
  },
  {
    id: 'calculator',
    title: '계산기',
    difficulty: 'medium',
    timeLimit: 900, // 15분
    xp: 150,
    description: '사칙연산이 가능한 계산기 앱을 만드세요.',
    requirements: [
      '0~9 숫자 버튼',
      '사칙연산 버튼 (+, -, ×, ÷)',
      '= 버튼으로 결과 계산',
      'C 버튼으로 전체 초기화',
      '현재 입력값과 연산식 화면 표시',
    ],
    starterPrompt:
      '계산기를 만들어줘. 숫자 버튼 0~9, 사칙연산(+, -, ×, ÷), = 버튼, C(초기화) 버튼이 있어야 해. 현재 입력값이 화면에 보여야 하고 연산 결과도 나와야 해.',
    systemPrompt: buildSystemPrompt(
      '계산기',
      '사칙연산이 가능한 계산기 앱을 만드세요.',
      [
        '0~9 숫자 버튼',
        '사칙연산 버튼 (+, -, ×, ÷)',
        '= 버튼으로 결과 계산',
        'C 버튼으로 전체 초기화',
        '현재 입력값과 연산식 화면 표시',
      ]
    ),
  },
  {
    id: 'todo',
    title: '미니 투두 앱',
    difficulty: 'hard',
    timeLimit: 1200, // 20분
    xp: 200,
    description: '할일을 추가, 완료, 삭제하고 필터링할 수 있는 투두 앱을 만드세요.',
    requirements: [
      '새 할일 입력창과 추가 버튼',
      '할일 목록 표시',
      '완료/미완료 토글 체크박스',
      '할일 삭제 버튼',
      '전체 / 진행중 / 완료 필터 탭',
    ],
    starterPrompt:
      '미니 투두 앱을 만들어줘. 할일을 입력해서 추가하고, 완료 체크도 되고, 삭제도 가능해야 해. 전체/진행중/완료로 필터링하는 탭도 있어야 해.',
    systemPrompt: buildSystemPrompt(
      '미니 투두 앱',
      '할일을 추가, 완료, 삭제하고 필터링할 수 있는 투두 앱을 만드세요.',
      [
        '새 할일 입력창과 추가 버튼',
        '할일 목록 표시',
        '완료/미완료 토글 체크박스',
        '할일 삭제 버튼',
        '전체 / 진행중 / 완료 필터 탭',
      ]
    ),
  },
  {
    id: 'pomodoro',
    title: '포모도로 타이머',
    difficulty: 'hard',
    timeLimit: 1500, // 25분
    xp: 250,
    description: '25분 집중 + 5분 휴식 사이클로 동작하는 포모도로 타이머를 만드세요.',
    requirements: [
      '25분 집중 타이머 (MM:SS 형식)',
      '5분 휴식 타이머',
      '시작 / 정지 / 리셋 버튼',
      '집중 세션 종료 시 자동으로 휴식 전환',
      '완료한 포모도로 세션 수 카운트 표시',
    ],
    starterPrompt:
      '포모도로 타이머를 만들어줘. 25분 집중하고 5분 쉬는 사이클이야. 시작/정지/리셋 버튼이 있어야 하고, 집중 세션이 끝나면 자동으로 휴식으로 넘어가야 해. 몇 번 완료했는지 카운트도 보여줘.',
    systemPrompt: buildSystemPrompt(
      '포모도로 타이머',
      '25분 집중 + 5분 휴식 사이클로 동작하는 포모도로 타이머를 만드세요.',
      [
        '25분 집중 타이머 (MM:SS 형식)',
        '5분 휴식 타이머',
        '시작 / 정지 / 리셋 버튼',
        '집중 세션 종료 시 자동으로 휴식 전환',
        '완료한 포모도로 세션 수 카운트 표시',
      ]
    ),
  },
];

export function getQuestById(id: string): Quest | undefined {
  return QUESTS.find((q) => q.id === id);
}
