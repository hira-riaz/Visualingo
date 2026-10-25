import { classroomScene, scoringTestCases } from "../src/lib/test-cases";
import { scoreScene } from "../src/lib/scoring";

for (const test of scoringTestCases) {
  const r = scoreScene(test.text, classroomScene);
  console.log(`\n--- ${test.label} ---`);
  console.log("Text:", test.text);
  console.log(
    JSON.stringify(
      {
        confident: r.confident,
        reason: r.reason,
        composite: r.composite,
        level: r.confident ? r.level : "(not scored)",
        vocabPoints: r.vocabPoints,
        grammarPoints: r.grammarPoints,
        coverageBonus: Math.round(r.coverageBonus * 10) / 10,
        connectorCount: r.connectorCount,
        keywordDump: r.keywordDump,
        matched: r.matches.map((m) => `${m.word}(${m.tier})`),
        fallback: r.fallbackMatches.map((m) => `${m.word}:${m.frequencyTier}`),
        matchedWordCount: r.matchedWordCount,
        feedback: r.feedback,
      },
      null,
      2
    )
  );
}
