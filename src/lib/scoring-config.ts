import type { TierKey } from "@/content/types";
import type { FrequencyTier } from "@/lib/word-frequency";

export type CefrLevel = "A1" | "A2" | "B1" | "B2" | "C1";

/**
 * Every tunable weight/threshold in the scoring engine lives here.
 * Retune the system by editing this object only — no logic changes needed.
 */
export const SCORING_CONFIG = {
  // Points per distinct scene-vocab match (each word counted once, never per occurrence).
  tierPoints: { easy: 1, medium: 3, hard: 5 } satisfies Record<TierKey, number>,

  // Fallback points for valid words that aren't in the scene's vocab bank.
  frequencyFallbackPoints: { common: 1, moderate: 2, rare: 3 } satisfies Record<
    FrequencyTier,
    number
  >,
  frequencyFallbackCap: 15,

  // Grammar signals
  connectorBonus: 2,
  connectorCap: 10,
  sentenceComplexityBonus: 5,
  sentenceComplexityWordThreshold: 12,
  sentenceVarietyBonus: 4,
  tenseUseBonus: 5, // present-tense description done well
  extraTenseBonus: 3, // occasional past/perfect on top of present
  agreementErrorPenalty: 3,
  agreementPenaltyCap: 9,
  tenseInconsistencyPenalty: 4,

  // Coverage
  coverageBonusMax: 10,
  coverageScale: 3,

  // Anti-gaming
  keywordDumpGrammarCap: 1, // grammar points allowed when there's no sentence structure
  keywordDumpCompositeCap: 20, // composite ceiling for pure keyword dumps
  minVerbsForStructure: 1,

  // Confidence floors
  minWordsForConfidentScore: 5,
  minRelevanceMatches: 2,
  minRelevanceMatchRatio: 0.12,

  connectors: [
    "because",
    "although",
    "while",
    "however",
    "in order to",
    "when",
    "if",
    "since",
    "whereas",
    "despite",
    "even though",
  ],

  // Calibrated against the learner corpus in src/lib/learner-corpus.ts
  // (composite ranges observed: A1 11-19, A2 25-28, B1 35-55, B2 48-63, C1 56-71).
  cefrThresholds: [
    { max: 22, level: "A1" },
    { max: 32, level: "A2" },
    { max: 46, level: "B1" },
    { max: 55, level: "B2" },
    { max: Infinity, level: "C1" },
  ] as { max: number; level: CefrLevel }[],
};

export type ScoringConfig = typeof SCORING_CONFIG;

export function compositeToLevel(
  composite: number,
  config: ScoringConfig = SCORING_CONFIG
): CefrLevel {
  for (const band of config.cefrThresholds) {
    if (composite <= band.max) return band.level;
  }
  return "C1";
}
