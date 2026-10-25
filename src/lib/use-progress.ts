import { useCallback, useEffect, useMemo, useState } from "react";

import type { TierKey } from "@/content/types";
import { compositeToLevel, type CefrLevel } from "@/lib/scoring";

const STORAGE_KEY = "visualingo-progress-v2";
const LEGACY_KEY = "visualingo-progress-v1";

/** How many of the most recent sessions feed the rolling CEFR snapshot. */
export const ROLLING_WINDOW = 10;

export type ScoredWord = { word: string; tier: TierKey };

export type SessionRecord = {
  id: string;
  /** ISO timestamp */
  date: string;
  category: string;
  sceneNames: string[];
  tier: string;
  level: CefrLevel;
  composite: number;
  matchedWords: ScoredWord[];
  bonusWords: ScoredWord[];
};

/** Backwards-compatible alias for the old record name. */
export type ProgressRecord = SessionRecord;

function isRecord(value: unknown): value is SessionRecord {
  return (
    !!value &&
    typeof value === "object" &&
    typeof (value as SessionRecord).date === "string" &&
    typeof (value as SessionRecord).level === "string"
  );
}

function normalize(value: unknown, index: number): SessionRecord | null {
  if (!isRecord(value)) return null;
  const raw = value as Partial<SessionRecord> & { date: string; level: CefrLevel };
  return {
    id: raw.id ?? `${raw.date}-${index}`,
    date: raw.date,
    category: raw.category ?? "Practice",
    sceneNames: Array.isArray(raw.sceneNames) ? raw.sceneNames : [],
    tier: raw.tier ?? "",
    level: raw.level,
    composite: typeof raw.composite === "number" ? raw.composite : 0,
    matchedWords: Array.isArray(raw.matchedWords) ? raw.matchedWords : [],
    bonusWords: Array.isArray(raw.bonusWords) ? raw.bonusWords : [],
  };
}

function read(): SessionRecord[] {
  if (typeof window === "undefined") return [];
  const raw =
    localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem(LEGACY_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((item, index) => normalize(item, index))
      .filter((item): item is SessionRecord => item !== null);
  } catch {
    return [];
  }
}

function persist(records: SessionRecord[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  localStorage.removeItem(LEGACY_KEY);
}

export type RollingSnapshot = {
  /** CEFR level averaged over the most recent sessions (max ROLLING_WINDOW). */
  level: CefrLevel | null;
  /** How many sessions actually went into the average. */
  sessionsUsed: number;
  average: number;
};

export function rollingSnapshot(history: SessionRecord[]): RollingSnapshot {
  const window = history.slice(0, ROLLING_WINDOW).filter((r) => r.composite > 0);
  if (window.length === 0) {
    return { level: history[0]?.level ?? null, sessionsUsed: history.length ? 1 : 0, average: 0 };
  }
  const average =
    window.reduce((sum, r) => sum + r.composite, 0) / window.length;
  return {
    level: compositeToLevel(average),
    sessionsUsed: window.length,
    average,
  };
}

/**
 * Single source of truth for this user's local session history.
 * Ordered most-recent-first, uncapped.
 */
export function useProgress() {
  const [history, setHistoryState] = useState<SessionRecord[]>([]);

  useEffect(() => {
    setHistoryState(read());
  }, []);

  const setHistory = useCallback((records: SessionRecord[]) => {
    setHistoryState(records);
    persist(records);
  }, []);

  const save = useCallback((record: Omit<SessionRecord, "id"> & { id?: string }) => {
    setHistoryState((prev) => {
      const next = [
        {
          ...record,
          id: record.id ?? `${record.date}-${Math.random().toString(36).slice(2, 8)}`,
        } as SessionRecord,
        ...prev,
      ];
      persist(next);
      return next;
    });
  }, []);

  const clear = useCallback(() => {
    setHistoryState([]);
    if (typeof window !== "undefined") {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(LEGACY_KEY);
    }
  }, []);

  const snapshot = useMemo(() => rollingSnapshot(history), [history]);

  return { history, setHistory, save, clear, snapshot };
}
