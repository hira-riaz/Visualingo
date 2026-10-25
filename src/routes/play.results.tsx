import { useEffect, useMemo, useRef } from "react";
import { Link, Navigate, createFileRoute, useNavigate } from "@tanstack/react-router";
import { RotateCcw, Layers, SlidersHorizontal, Home } from "lucide-react";

import { LevelBadge, TierPill } from "@/components/level-badge";
import { useGame } from "@/lib/game-store";
import { combinedScore } from "@/lib/scoring";
import type { TierKey } from "@/content/types";
import { useProgress } from "@/lib/use-progress";

export const Route = createFileRoute("/play/results")({
  head: () => ({
    meta: [
      { title: "Your result — visualingo" },
      {
        name: "description",
        content: "Review your CEFR estimate and the words you used.",
      },
      { property: "og:title", content: "Your result — visualingo" },
      {
        property: "og:description",
        content: "Review your CEFR estimate and the words you used.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ResultsPage,
});

function ResultsPage() {
  const { session, chooseCategory, reset } = useGame();
  const navigate = useNavigate();
  const { save, snapshot } = useProgress();
  const savedRef = useRef(false);

  const { combined, usedWords, bonusWords, perScene } = useMemo(() => {
    if (!session) {
      return {
        combined: {
          average: 0,
          level: "A1" as const,
          matchedWordCount: 0,
          confident: false,
        },
        usedWords: [] as { word: string; tier: TierKey }[],
        bonusWords: [] as { word: string; tier: TierKey }[],
        perScene: [] as ReturnType<typeof buildSceneSummary>[],
      };
    }
    const scores = session.responses.map((r) => r.score);
    const combined = combinedScore(scores);

    const used = new Map<string, TierKey>();
    const allBonus: { word: string; tier: TierKey }[] = [];
    for (let i = 0; i < session.scenes.length; i++) {
      const score = session.responses[i]?.score;
      if (!score) continue;
      for (const match of score.matches) {
        const existing = used.get(match.word);
        if (!existing || rank(match.tier) > rank(existing)) {
          used.set(match.word, match.tier);
        }
      }
      allBonus.push(...score.bonusWords);
    }
    const usedSet = new Set(used.keys());
    const usedWords = Array.from(used.entries()).map(([word, tier]) => ({
      word,
      tier,
    }));
    const bonusMap = new Map<string, TierKey>();
    for (const { word, tier } of allBonus) {
      if (usedSet.has(word)) continue;
      const existing = bonusMap.get(word);
      if (!existing || rank(tier) > rank(existing)) {
        bonusMap.set(word, tier);
      }
    }
    const bonusWords = Array.from(bonusMap.entries()).map(([word, tier]) => ({
      word,
      tier,
    }));

    const perScene = session.scenes.map((scene, index) =>
      buildSceneSummary(scene, session.responses[index])
    );
    return { combined, usedWords, bonusWords, perScene };
  }, [session]);

  useEffect(() => {
    if (session?.category && !savedRef.current) {
      save({
        date: new Date().toISOString(),
        category: session.category.category,
        sceneNames: session.scenes.map((s) => s.display_name),
        tier: session.tier,
        level: combined.level,
        composite: Number(combined.average.toFixed(1)),
        matchedWords: usedWords,
        bonusWords,
      });
      savedRef.current = true;
    }
  }, [session, combined, usedWords, bonusWords, save]);

  if (!session?.category) {
    return <MissingSession />;
  }

  const playAgainSameCategory = () => {
    chooseCategory(session.category!);
    navigate({ to: "/play/scene" });
  };

  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <div className="animate-enter flex flex-col items-center rounded-[2rem] border-2 border-candy-line bg-candy-soft p-8 text-center">
        <p className="text-xs font-bold uppercase tracking-widest text-candy-deep">
          {combined.confident ? "Estimated CEFR level" : "Not enough to score"}
        </p>
        {combined.confident ? (
          <div className="mt-4 flex animate-scale-in items-center gap-3 [animation-delay:350ms] [animation-fill-mode:both]">
            <LevelBadge level={combined.level} />
            <span className="text-4xl font-bold text-foreground">
              {combined.level}
            </span>
          </div>
        ) : (
          <p className="mt-4 text-xl font-bold text-foreground">
            Try describing the picture in more detail
          </p>
        )}
        <p className="mt-3 text-sm font-medium text-muted-foreground">
          Based on your descriptions of {session.category.category}
        </p>
        <p className="mt-1 text-xs font-bold text-candy-deep">
          Based on {combined.matchedWordCount} matched{" "}
          {combined.matchedWordCount === 1 ? "word" : "words"}
        </p>
      </div>

      {snapshot.level && snapshot.sessionsUsed > 0 && (
        <div className="mt-4 flex items-center justify-center gap-3 rounded-[1.5rem] border-2 border-border bg-card p-4">
          <LevelBadge level={snapshot.level} />
          <div className="text-left">
            <p className="text-sm font-bold text-foreground">
              Your overall level: {snapshot.level}
            </p>
            <p className="text-xs font-medium text-muted-foreground">
              Based on your last {snapshot.sessionsUsed}{" "}
              {snapshot.sessionsUsed === 1 ? "session" : "sessions"}
            </p>
          </div>
        </div>
      )}



      <section
        className="mt-8 animate-fade-in space-y-4 [animation-delay:550ms] [animation-fill-mode:both]"
      >
        <h2 className="text-lg font-bold text-foreground">Scene breakdown</h2>
        {perScene.map((item) => (
          <div
            key={item.sceneId}
            className="rounded-[1.5rem] border border-border bg-card p-4 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <span className="font-bold text-foreground">
                {item.sceneName}
              </span>
              {item.tooShort ? (
                <span className="text-sm text-muted-foreground">
                  Try describing a bit more
                </span>
              ) : (
                <LevelBadge level={item.level} />
              )}
            </div>
            <p className="mt-2 text-sm text-muted-foreground">{item.feedback}</p>
          </div>
        ))}
      </section>

      {usedWords.length > 0 && (
        <section className="mt-8 animate-fade-in [animation-delay:700ms] [animation-fill-mode:both]">
          <h2 className="text-lg font-bold text-foreground">
            Words you used
          </h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {usedWords.map(({ word, tier }) => (
              <TierPill key={word} tier={tier} label={word} />
            ))}
          </div>
        </section>
      )}

      {bonusWords.length > 0 && (
        <section className="mt-8 animate-fade-in [animation-delay:850ms] [animation-fill-mode:both]">
          <h2 className="text-lg font-bold text-foreground">Bonus words</h2>
          <p className="text-sm text-muted-foreground">
            Vocabulary from the scenes you could try using next time.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {bonusWords.map(({ word, tier }) => (
              <TierPill key={word} tier={tier} label={word} />
            ))}
          </div>
        </section>
      )}

      <section className="mt-10 grid animate-fade-in gap-3 [animation-delay:1000ms] [animation-fill-mode:both] sm:grid-cols-3">
        <button
          type="button"
          onClick={playAgainSameCategory}
          className="btn-candy inline-flex min-h-[3.25rem] items-center justify-center gap-2 px-4 py-3 text-sm"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          New scene
        </button>
        <Link
          to="/play/category"
          className="inline-flex min-h-[3.25rem] items-center justify-center gap-2 rounded-2xl border-2 border-border bg-card px-4 py-3 text-sm font-bold text-foreground transition-colors hover:bg-secondary"
        >
          <Layers className="h-4 w-4" aria-hidden="true" />
          New category
        </Link>
        <Link
          to="/play/tier"
          onClick={() => reset()}
          className="inline-flex min-h-[3.25rem] items-center justify-center gap-2 rounded-2xl border-2 border-border bg-card px-4 py-3 text-sm font-bold text-foreground transition-colors hover:bg-secondary"
        >
          <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
          Change tier
        </Link>
      </section>

      <div className="mt-6 text-center">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-muted-foreground transition-colors hover:text-foreground"
        >
          <Home className="h-4 w-4" aria-hidden="true" />
          Back home
        </Link>
      </div>
    </main>
  );
}

function rank(tier: TierKey): number {
  return tier === "hard" ? 3 : tier === "medium" ? 2 : 1;
}

function buildSceneSummary(
  scene: { scene_id: string; display_name: string },
  response: { text: string; score: import("@/lib/scoring").SceneScore } | undefined
) {
  if (!response) {
    return {
      sceneId: scene.scene_id,
      sceneName: scene.display_name,
      tooShort: true,
      level: "A1" as const,
      feedback: "No response submitted.",
    };
  }
  return {
    sceneId: scene.scene_id,
    sceneName: scene.display_name,
    tooShort: response.score.tooShort,
    level: response.score.level,
    feedback: response.score.feedback,
  };
}

function MissingSession() {
  return <Navigate to="/play/tier" />;
}
