import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";

import { categories } from "@/content/registry";
import type { Scene } from "@/content/types";
import { scoreScene, type SceneScore } from "@/lib/scoring";
import { classroomScene, scoringTestCases } from "@/lib/test-cases";

export const Route = createFileRoute("/dev/scoring")({
  head: () => ({
    meta: [
      { title: "Scoring harness — visualingo dev" },
      {
        name: "description",
        content:
          "Internal harness for inspecting the visualingo CEFR scoring engine against sample descriptions.",
      },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Scoring harness — visualingo dev" },
      {
        property: "og:description",
        content:
          "Internal harness for inspecting the visualingo CEFR scoring engine.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ScoringHarness,
});

const allScenes: { key: string; label: string; scene: Scene }[] =
  categories.flatMap((c) =>
    c.scenes.map((s) => ({
      key: `${c.category}/${s.scene_id}`,
      label: `${c.category} — ${s.display_name}`,
      scene: s,
    }))
  );

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex gap-2 text-sm">
      <span className="w-40 shrink-0 text-muted-foreground">{label}</span>
      <span className="font-medium break-words">{value}</span>
    </div>
  );
}

function Breakdown({ score }: { score: SceneScore }) {
  const byTier = (tier: "easy" | "medium" | "hard") =>
    score.matches.filter((m) => m.tier === tier).map((m) => m.word);
  return (
    <div className="space-y-1">
      <Row
        label="Confident"
        value={
          score.confident ? "yes" : `no — ${score.reason ?? "unknown reason"}`
        }
      />
      <Row label="Composite" value={score.composite} />
      <Row
        label="CEFR level"
        value={score.confident ? score.level : "(not scored)"}
      />
      <Row label="Vocab points" value={score.vocabPoints} />
      <Row label="Grammar points" value={score.grammarPoints} />
      <Row
        label="Coverage bonus"
        value={Math.round(score.coverageBonus * 10) / 10}
      />
      <Row label="Connectors" value={score.connectorCount} />
      <Row label="Keyword dump" value={score.keywordDump ? "yes" : "no"} />
      <Row label="Easy matches" value={byTier("easy").join(", ") || "—"} />
      <Row label="Medium matches" value={byTier("medium").join(", ") || "—"} />
      <Row label="Hard matches" value={byTier("hard").join(", ") || "—"} />
      <Row
        label="Frequency fallback"
        value={
          score.fallbackMatches
            .map((m) => `${m.word} (${m.frequencyTier})`)
            .join(", ") || "—"
        }
      />
      <Row label="Matched word count" value={score.matchedWordCount} />
      <Row label="Feedback" value={score.feedback} />
    </div>
  );
}

function ScoringHarness() {
  const [sceneKey, setSceneKey] = useState(
    allScenes.find((s) => s.scene.scene_id === classroomScene.scene_id)?.key ??
      allScenes[0]?.key ??
      ""
  );
  const [text, setText] = useState("");

  const scene =
    allScenes.find((s) => s.key === sceneKey)?.scene ?? classroomScene;

  const cases = useMemo(
    () =>
      scoringTestCases.map((c) => ({
        ...c,
        score: scoreScene(c.text, classroomScene),
      })),
    []
  );

  const liveScore = text.trim() ? scoreScene(text, scene) : null;

  return (
    <main className="mx-auto w-full max-w-3xl space-y-8 px-4 py-10">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold">Scoring harness</h1>
        <p className="text-sm text-muted-foreground">
          Runs the live engine (src/lib/scoring.ts). Sample cases score against
          the School / Classroom scene.
        </p>
      </header>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Sample cases</h2>
        {cases.map((c) => (
          <article
            key={c.label}
            className="rounded-2xl border border-border bg-card p-4 space-y-2"
          >
            <h3 className="font-semibold">{c.label}</h3>
            <p className="text-sm italic text-muted-foreground">“{c.text}”</p>
            <Breakdown score={c.score} />
          </article>
        ))}
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Try your own</h2>
        <label className="block text-sm">
          <span className="text-muted-foreground">Scene</span>
          <select
            className="mt-1 w-full rounded-xl border border-border bg-background p-2"
            value={sceneKey}
            onChange={(e) => setSceneKey(e.target.value)}
          >
            {allScenes.map((s) => (
              <option key={s.key} value={s.key}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
        <textarea
          className="min-h-32 w-full rounded-xl border border-border bg-background p-3 text-sm"
          placeholder="Paste a description…"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        {liveScore ? (
          <div className="rounded-2xl border border-border bg-card p-4">
            <Breakdown score={liveScore} />
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            Type something to see the breakdown.
          </p>
        )}
      </section>
    </main>
  );
}
