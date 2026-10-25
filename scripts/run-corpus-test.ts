import { classroomScene } from "../src/lib/test-cases";
import { learnerCorpus } from "../src/lib/learner-corpus";
import { scoreScene } from "../src/lib/scoring";

const rows = learnerCorpus.map((s) => {
  const r = scoreScene(s.text, classroomScene);
  return {
    label: s.label,
    expected: s.expected,
    words: s.text.split(/\s+/).length,
    composite: Math.round(r.composite * 10) / 10,
    got: r.confident ? r.level : "(not scored)",
    confident: r.confident,
    reason: r.reason ?? "",
    matched: r.matchedWordCount,
    vocab: r.vocabPoints,
    grammar: r.grammarPoints,
    coverage: Math.round(r.coverageBonus * 10) / 10,
  };
});

console.table(rows);

const byLevel = new Map<string, number[]>();
for (const r of rows) {
  if (!byLevel.has(r.expected)) byLevel.set(r.expected, []);
  byLevel.get(r.expected)!.push(r.composite);
}
console.log("\nComposite range per expected band:");
for (const [lvl, vals] of [...byLevel.entries()].sort()) {
  const s = vals.slice().sort((a, b) => a - b);
  const mean = s.reduce((a, b) => a + b, 0) / s.length;
  console.log(
    `${lvl}: n=${s.length} min=${s[0]} max=${s[s.length - 1]} mean=${Math.round(mean * 10) / 10} [${s.join(", ")}]`
  );
}
