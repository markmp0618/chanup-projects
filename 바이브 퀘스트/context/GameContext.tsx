'use client';

import {
  createContext,
  useContext,
  useReducer,
  useEffect,
  type ReactNode,
  type Dispatch,
} from 'react';
import type { GameState, GameAction } from '@/lib/types';
import { loadProgress, saveProgress } from '@/lib/storage';
import { getLevel } from '@/lib/levels';

const DEFAULT_STATE: GameState = {
  version: 1,
  xp: 0,
  level: 1,
  completedQuests: [],
  hydrated: false,
};

function reducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'HYDRATE':
      return { ...action.payload, hydrated: true };

    case 'COMPLETE_QUEST': {
      const entry = action.payload;
      const previous = state.completedQuests.find((q) => q.questId === entry.questId);
      const otherCompleted = state.completedQuests.filter((q) => q.questId !== entry.questId);
      const newXp = state.xp - (previous?.xpEarned ?? 0) + entry.xpEarned;
      return {
        ...state,
        xp: newXp,
        level: getLevel(newXp),
        completedQuests: [entry, ...otherCompleted],
      };
    }

    case 'RESET':
      return { ...DEFAULT_STATE, hydrated: true };

    default:
      return state;
  }
}

const GameStateCtx = createContext<GameState | null>(null);
const GameDispatchCtx = createContext<Dispatch<GameAction> | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, DEFAULT_STATE);

  // Hydrate from localStorage after mount (SSR-safe)
  useEffect(() => {
    dispatch({ type: 'HYDRATE', payload: loadProgress() });
  }, []);

  // Persist to localStorage whenever state changes, but only after hydration
  useEffect(() => {
    if (!state.hydrated) return;
    saveProgress({
      version: state.version,
      xp: state.xp,
      level: state.level,
      completedQuests: state.completedQuests,
    });
  }, [state]);

  return (
    <GameStateCtx.Provider value={state}>
      <GameDispatchCtx.Provider value={dispatch}>
        {children}
      </GameDispatchCtx.Provider>
    </GameStateCtx.Provider>
  );
}

export function useGame(): GameState {
  const ctx = useContext(GameStateCtx);
  if (!ctx) throw new Error('useGame must be used within <GameProvider>');
  return ctx;
}

export function useGameDispatch(): Dispatch<GameAction> {
  const ctx = useContext(GameDispatchCtx);
  if (!ctx) throw new Error('useGameDispatch must be used within <GameProvider>');
  return ctx;
}
