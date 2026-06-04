export type Difficulty = 'easy' | 'medium' | 'hard';
export type Grade = 'S' | 'A' | 'B' | 'C';

export interface Quest {
  id: string;
  title: string;
  difficulty: Difficulty;
  timeLimit: number; // seconds
  xp: number;
  description: string;
  requirements: string[];
  starterPrompt: string;
  systemPrompt: string;
}

export interface CompletedQuest {
  questId: string;
  completedAt: number; // unix timestamp ms
  timeRemaining: number; // seconds left when submitted
  score: number; // 0–100
  grade: Grade;
  xpEarned: number;
  code: string; // final generated code
}

// Persisted to localStorage (no runtime-only fields)
export interface UserProgress {
  version: number;
  xp: number;
  level: number;
  completedQuests: CompletedQuest[];
}

// Runtime state in GameContext
export interface GameState extends UserProgress {
  hydrated: boolean;
}

export interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export type GameAction =
  | { type: 'HYDRATE'; payload: UserProgress }
  | { type: 'COMPLETE_QUEST'; payload: CompletedQuest }
  | { type: 'RESET' };
