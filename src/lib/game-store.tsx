import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import type { Category, Scene } from "@/content/types";
import type { SceneScore } from "@/lib/scoring";

export type ResponseRecord = {
  text: string;
  score: SceneScore;
};

export type GameSession = {
  tier: string;
  category?: Category;
  scenes: Scene[];
  sceneIndex: number;
  responses: ResponseRecord[];
};

type GameContextValue = {
  session: GameSession | null;
  startTier: (tier: string) => void;
  chooseCategory: (category: Category) => void;
  submitResponse: (text: string, score: SceneScore) => void;
  reset: () => void;
};

const GameContext = createContext<GameContextValue | null>(null);

function shuffle<T>(array: T[]): T[] {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = copy[i]!;
    copy[i] = copy[j]!;
    copy[j] = temp;
  }
  return copy;
}

export function GameProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<GameSession | null>(null);

  const startTier = useCallback((tier: string) => {
    setSession({ tier, scenes: [], sceneIndex: 0, responses: [] });
  }, []);

  const chooseCategory = useCallback((category: Category) => {
    const scenes = shuffle(category.scenes).slice(0, 2);
    setSession((prev) => ({
      tier: prev?.tier ?? "",
      category,
      scenes,
      sceneIndex: 0,
      responses: [],
    }));
  }, []);

  const submitResponse = useCallback((text: string, score: SceneScore) => {
    setSession((prev) => {
      if (!prev) return prev;
      const responses = [...prev.responses, { text, score }];
      return {
        ...prev,
        responses,
        sceneIndex: Math.min(prev.sceneIndex + 1, prev.scenes.length - 1),
      };
    });
  }, []);

  const reset = useCallback(() => {
    setSession(null);
  }, []);

  const value = useMemo(
    () => ({
      session,
      startTier,
      chooseCategory,
      submitResponse,
      reset,
    }),
    [session, startTier, chooseCategory, submitResponse, reset]
  );

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame() {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error("useGame must be used within a GameProvider");
  }
  return context;
}
