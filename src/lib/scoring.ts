import type { Scene, TierKey, VocabEntry } from "@/content/types";
import {
  SCORING_CONFIG,
  compositeToLevel,
  type CefrLevel,
  type ScoringConfig,
} from "@/lib/scoring-config";
import {
  lookupFrequencyTier,
  STOP_WORDS,
  type FrequencyTier,
} from "@/lib/word-frequency";

export type { CefrLevel };
export { SCORING_CONFIG, compositeToLevel };
export const CEFR_BANDS = SCORING_CONFIG.cefrThresholds;

export type VocabMatch = {
  word: string;
  tier: TierKey;
  matchedVariant: string;
};

export type FallbackMatch = {
  word: string;
  frequencyTier: FrequencyTier;
};

export type LowConfidenceReason = "too_short" | "off_topic" | null;

export type SceneScore = {
  /** false when the response is too short or clearly off-topic */
  confident: boolean;
  reason: LowConfidenceReason;
  tooShort: boolean;
  composite: number;
  level: CefrLevel;
  easyCount: number;
  mediumCount: number;
  hardCount: number;
  connectorCount: number;
  grammarPoints: number;
  vocabPoints: number;
  coverageBonus: number;
  matchedWordCount: number;
  keywordDump: boolean;
  feedback: string;
  matches: VocabMatch[];
  fallbackMatches: FallbackMatch[];
  bonusWords: { word: string; tier: TierKey }[];
};

// ---------------------------------------------------------------- text utils

function normalizeText(text: string) {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\s'-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const normalizePhrase = normalizeText;

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Conservative suffix stripping. Never produces stems shorter than 4 chars
 * (except ies→y) and leaves short/common words ("this", "used", "cats")
 * untouched so they can't degenerate into fragments like "thi" or "tak".
 */
function lemmatize(word: string) {
  if (word.length <= 4) return word;
  if (word.endsWith("ies")) return `${word.slice(0, -3)}y`;
  if (word.endsWith("ing") && word.length > 5) {
    const stem = word.slice(0, -3);
    if (stem.length < 4) return word;
    return stem;
  }
  if (word.endsWith("ed") && word.length > 5) return word.slice(0, -2);
  if (word.endsWith("es")) return word.slice(0, -2);
  if (word.endsWith("s") && !word.endsWith("ss")) return word.slice(0, -1);
  return word;
}

/**
 * Lookup candidates for the frequency fallback: the raw token first, then
 * stripped forms (with undoubling and +e variants) so "taking" can reach
 * "take" without ever emitting a bare "tak".
 */
function lemmaCandidates(token: string): string[] {
  const out = [token];
  const push = (s: string) => {
    if (s.length >= 3 && !out.includes(s)) out.push(s);
  };
  if (token.endsWith("ies") && token.length > 4) {
    push(`${token.slice(0, -3)}y`);
  } else if (token.endsWith("ing") && token.length > 5) {
    const stem = token.slice(0, -3);
    if (stem.length >= 3) {
      push(stem);
      push(`${stem}e`);
      if (/([^aeiou])\1$/.test(stem)) {
        const undoubled = stem.slice(0, -1);
        push(undoubled);
        push(`${undoubled}e`);
      }
    }
  } else if (token.endsWith("ed") && token.length > 4) {
    const stem = token.slice(0, -2);
    if (stem.length >= 3) {
      push(stem);
      push(`${stem}e`);
    }
  } else if (token.endsWith("es") && token.length > 4) {
    push(token.slice(0, -2));
  } else if (token.endsWith("s") && !token.endsWith("ss") && token.length > 4) {
    push(token.slice(0, -1));
  }
  return out;
}

function splitSentences(text: string) {
  return text
    .split(/[.!?\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

// ------------------------------------------------------------ vocab matching

function flattenVocab(scene: Scene) {
  const tiers: TierKey[] = ["easy", "medium", "hard"];
  const entries: { tier: TierKey; entry: VocabEntry; variants: string[] }[] = [];
  for (const tier of tiers) {
    for (const entry of scene.vocab_bank[tier]) {
      const variants = [
        normalizePhrase(entry.word),
        ...entry.synonyms.map(normalizePhrase),
      ].filter(Boolean);
      entries.push({ tier, entry, variants });
    }
  }
  return entries;
}

/** Distinct-word matching: each vocab entry can score at most once. */
function matchVocab(text: string, scene: Scene) {
  const normalized = normalizeText(text);
  const working = ` ${normalized} `;
  const lemmaWorking = ` ${normalized
    .split(" ")
    .filter(Boolean)
    .map(lemmatize)
    .join(" ")} `;

  const sorted = [...flattenVocab(scene)].sort((a, b) => {
    const longestA = Math.max(...a.variants.map((v) => v.length), 0);
    const longestB = Math.max(...b.variants.map((v) => v.length), 0);
    return longestB - longestA;
  });

  const usedCanonical = new Set<string>();
  const matches: VocabMatch[] = [];
  const consumedLemmas = new Set<string>();

  for (const { tier, entry, variants } of sorted) {
    if (usedCanonical.has(entry.word)) continue;
    const uniqueVariants = Array.from(new Set(variants)).sort(
      (a, b) => b.length - a.length
    );
    for (const variant of uniqueVariants) {
      const escaped = escapeRegExp(variant);
      const re = new RegExp(`(^| )${escaped}( |$)`);
      const lemmaVariant = variant
        .split(" ")
        .map(lemmatize)
        .join(" ");
      const lemmaRe = new RegExp(`(^| )${escapeRegExp(lemmaVariant)}( |$)`);
      if (re.test(working) || lemmaRe.test(lemmaWorking)) {
        usedCanonical.add(entry.word);
        matches.push({ word: entry.word, tier, matchedVariant: variant });
        for (const part of lemmaVariant.split(" ")) consumedLemmas.add(part);
        break;
      }
    }
  }

  return { matches, consumedLemmas };
}

/** Valid-but-unlisted words still score, via a general frequency list. */
function matchFrequencyFallback(
  text: string,
  consumedLemmas: Set<string>
): FallbackMatch[] {
  const seen = new Set<string>();
  const out: FallbackMatch[] = [];
  for (const token of normalizeText(text).split(" ").filter(Boolean)) {
    // Function words are grammatical filler, not vocabulary content.
    if (token.length < 3 || STOP_WORDS.has(token)) continue;
    const lemma = lemmatize(token);
    if (consumedLemmas.has(lemma) || seen.has(lemma)) continue;
    const tier = lemmaCandidates(token)
      .map((c) => lookupFrequencyTier(c))
      .find((t) => t !== undefined);
    if (!tier) continue;
    seen.add(lemma);
    out.push({ word: lemma, frequencyTier: tier });
  }
  return out;
}

// ---------------------------------------------------------------- grammar

function countConnectors(text: string, config: ScoringConfig) {
  const lower = text.toLowerCase();
  let count = 0;
  for (const connector of config.connectors) {
    const re = new RegExp(`\\b${escapeRegExp(connector)}\\b`, "g");
    const matches = lower.match(re);
    if (matches) count += matches.length;
  }
  return count;
}

const SINGULAR_SUBJECTS =
  "(he|she|it|this|that|the [a-z]+|a [a-z]+|an [a-z]+|one [a-z]+)";
const PLURAL_SUBJECTS = "(they|we|these|those|people|children|men|women)";

function countAgreementErrors(text: string) {
  const lower = text.toLowerCase();
  const patterns = [
    new RegExp(`\\b${SINGULAR_SUBJECTS}\\s+(are|were|have)\\b`, "g"),
    new RegExp(`\\b${PLURAL_SUBJECTS}\\s+(is|was|has)\\b`, "g"),
    /\b(he|she|it)\s+(do|go|make|take|want|need|look)\b/g,
    /\b(i|we|they|you)\s+(is|was|has)\b/g,
  ];
  let errors = 0;
  for (const re of patterns) {
    const found = lower.match(re);
    if (found) errors += found.length;
  }
  return errors;
}

/** Distinct sentence openings/shapes — "There is a X." repeated shouldn't pay. */
function hasSentenceVariety(sentences: string[]) {
  if (sentences.length < 2) return false;
  const shapes = new Set(
    sentences.map((s) =>
      normalizeText(s).split(" ").slice(0, 3).join(" ")
    )
  );
  return shapes.size >= Math.max(2, Math.ceil(sentences.length * 0.6));
}

type GrammarResult = {
  points: number;
  connectorCount: number;
  keywordDump: boolean;
};

function computeGrammar(
  text: string,
  config: ScoringConfig
): GrammarResult {
  const lower = normalizeText(text);
  const words = lower.split(" ").filter(Boolean);
  const sentences = splitSentences(text);
  const connectorCount = countConnectors(text, config);

  // Keyword dumping: nouns listed with no verb / no sentence structure.
  const verbCount = (
    lower.match(
      /\b(is|are|am|was|were|be|being|been|has|have|had|do|does|did|\w+ing|\w+s)\b/g
    ) ?? []
  ).length;
  const hasVerbForm = /\b(is|are|am|was|were|has|have|had|do|does|did|\w+ing|\w+ed)\b/.test(
    lower
  );
  const commaListRatio =
    words.length > 0 ? (text.match(/,/g) ?? []).length / words.length : 0;
  const keywordDump =
    !hasVerbForm ||
    verbCount < config.minVerbsForStructure ||
    (commaListRatio > 0.3 && sentences.length <= 1);

  if (keywordDump) {
    return {
      points: Math.min(config.keywordDumpGrammarCap, config.keywordDumpGrammarCap),
      connectorCount,
      keywordDump: true,
    };
  }

  let points = Math.min(connectorCount * config.connectorBonus, config.connectorCap);

  const avgWordsPerSentence =
    sentences.length > 0 ? words.length / sentences.length : words.length;
  if (avgWordsPerSentence >= config.sentenceComplexityWordThreshold) {
    points += config.sentenceComplexityBonus;
  }

  if (hasSentenceVariety(sentences)) points += config.sentenceVarietyBonus;

  // Present tense is what a picture description expects; past/perfect is a plus.
  const presentSimple = /\b(is|are|am)\b/.test(lower);
  const presentContinuous = /\b(is|are|am)\s+\w+ing\b/.test(lower);
  const pastSimple = /\b(was|were)\b/.test(lower) || /\b\w+ed\b/.test(lower);
  const perfect = /\b(has|have)\s+\w+(ed|en)\b/.test(lower);

  if (presentContinuous || presentSimple) points += config.tenseUseBonus;
  if (pastSimple || perfect) points += config.extraTenseBonus;

  // Unmotivated tense mixing within a description is a beginner signal.
  if ((presentSimple || presentContinuous) && pastSimple && !perfect) {
    const mixedInSameSentence = sentences.some((s) => {
      const l = normalizeText(s);
      return /\b(is|are|am)\b/.test(l) && /\b(was|were)\b/.test(l);
    });
    if (mixedInSameSentence) points -= config.tenseInconsistencyPenalty;
  }

  const agreementErrors = countAgreementErrors(text);
  points -= Math.min(
    agreementErrors * config.agreementErrorPenalty,
    config.agreementPenaltyCap
  );

  return { points: Math.max(0, points), connectorCount, keywordDump: false };
}

// ---------------------------------------------------------------- feedback

function computeBonusWords(
  scene: Scene,
  matches: VocabMatch[]
): { word: string; tier: TierKey }[] {
  const matchedWords = new Set(matches.map((m) => m.word));
  const tiers: TierKey[] = ["easy", "medium", "hard"];
  const bonus: { word: string; tier: TierKey }[] = [];
  for (const tier of tiers) {
    for (const entry of scene.vocab_bank[tier]) {
      if (!matchedWords.has(entry.word)) bonus.push({ word: entry.word, tier });
    }
  }
  return bonus;
}

function buildFeedback(score: Omit<SceneScore, "feedback">): string {
  if (!score.confident) {
    return score.reason === "too_short"
      ? "This response is a bit short to score confidently. Try describing the scene in a few more sentences."
      : "Not much of this matched the picture. Try describing what you can actually see in the scene.";
  }
  if (score.keywordDump) {
    return "Good vocabulary, but try building full sentences — grammar carries as much weight as words here.";
  }
  const parts: string[] = [];
  if (score.hardCount > 0)
    parts.push(`${score.hardCount} advanced ${plural(score.hardCount, "word")}`);
  if (score.mediumCount > 0)
    parts.push(
      `${score.mediumCount} mid-level ${plural(score.mediumCount, "word")}`
    );
  else if (score.easyCount > 0 && score.hardCount === 0)
    parts.push("core scene vocabulary");
  if (score.connectorCount > 0) parts.push("linking words");

  if (parts.length === 0) {
    return "A clear description — try adding more scene-specific vocabulary next time.";
  }
  return `You used ${parts.join(", ")} — nice range.`;
}

function plural(n: number, word: string) {
  return n === 1 ? word : `${word}s`;
}

// ---------------------------------------------------------------- entry point

export function scoreScene(
  text: string,
  scene: Scene,
  config: ScoringConfig = SCORING_CONFIG
): SceneScore {
  const normalized = normalizeText(text);
  const tokens = normalized.split(" ").filter(Boolean);
  const tooShort = tokens.length < config.minWordsForConfidentScore;

  const { matches, consumedLemmas } = matchVocab(text, scene);
  const fallbackMatches = matchFrequencyFallback(text, consumedLemmas);

  const easyCount = matches.filter((m) => m.tier === "easy").length;
  const mediumCount = matches.filter((m) => m.tier === "medium").length;
  const hardCount = matches.filter((m) => m.tier === "hard").length;

  const sceneVocabPoints =
    easyCount * config.tierPoints.easy +
    mediumCount * config.tierPoints.medium +
    hardCount * config.tierPoints.hard;

  const fallbackPoints = Math.min(
    fallbackMatches.reduce(
      (sum, m) => sum + config.frequencyFallbackPoints[m.frequencyTier],
      0
    ),
    config.frequencyFallbackCap
  );

  const vocabPoints = sceneVocabPoints + fallbackPoints;
  const grammar = computeGrammar(text, config);

  const totalEntries =
    scene.vocab_bank.easy.length +
    scene.vocab_bank.medium.length +
    scene.vocab_bank.hard.length;
  const coverageBonus =
    totalEntries > 0
      ? Math.min(
          (matches.length / totalEntries) *
            config.coverageBonusMax *
            config.coverageScale,
          config.coverageBonusMax
        )
      : 0;

  // Relevance floor: not enough of the response touches the scene at all.
  const relevanceRatio = tokens.length > 0 ? matches.length / tokens.length : 0;
  const offTopic =
    !tooShort &&
    matches.length < config.minRelevanceMatches &&
    relevanceRatio < config.minRelevanceMatchRatio;

  const confident = !tooShort && !offTopic;

  let composite = vocabPoints + grammar.points + coverageBonus;
  // One dimension alone shouldn't reach the higher bands.
  if (grammar.keywordDump) {
    composite = Math.min(composite, config.keywordDumpCompositeCap);
  }
  composite = Math.round(composite * 10) / 10;

  const base: Omit<SceneScore, "feedback"> = {
    confident,
    reason: tooShort ? "too_short" : offTopic ? "off_topic" : null,
    tooShort: !confident,
    composite: confident ? composite : 0,
    level: compositeToLevel(confident ? composite : 0, config),
    easyCount,
    mediumCount,
    hardCount,
    connectorCount: grammar.connectorCount,
    grammarPoints: grammar.points,
    vocabPoints,
    coverageBonus,
    matchedWordCount: matches.length + fallbackMatches.length,
    keywordDump: grammar.keywordDump,
    matches,
    fallbackMatches,
    bonusWords: computeBonusWords(scene, matches),
  };

  return { ...base, feedback: buildFeedback(base) };
}

export function combinedScore(
  scores: SceneScore[],
  config: ScoringConfig = SCORING_CONFIG
): { average: number; level: CefrLevel; matchedWordCount: number; confident: boolean } {
  const confidentScores = scores.filter((s) => s.confident);
  const matchedWordCount = scores.reduce((sum, s) => sum + s.matchedWordCount, 0);
  if (confidentScores.length === 0) {
    return { average: 0, level: "A1", matchedWordCount, confident: false };
  }
  const average =
    confidentScores.reduce((sum, s) => sum + s.composite, 0) /
    confidentScores.length;
  return {
    average,
    level: compositeToLevel(average, config),
    matchedWordCount,
    confident: true,
  };
}
