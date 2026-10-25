import { Link, createFileRoute } from "@tanstack/react-router";
import { Mic, BarChart3 } from "lucide-react";

import { LevelSnapshot } from "@/components/level-snapshot";
import { useProgress } from "@/lib/use-progress";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "visualingo — Describe scenes, build vocabulary" },
      {
        name: "description",
        content:
          "A calm, mobile-friendly language game for adult learners. Describe illustrated scenes by speaking or typing and get a rule-based CEFR level estimate.",
      },
      {
        property: "og:title",
        content: "visualingo — Describe scenes, build vocabulary",
      },
      {
        property: "og:description",
        content:
          "A calm, mobile-friendly language game for adult learners. Describe illustrated scenes by speaking or typing and get a rule-based CEFR level estimate.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

function Home() {
  const { snapshot } = useProgress();

  return (
    <main className="flex min-h-[calc(100vh-4rem)] flex-col items-center justify-center px-6 py-12 text-center">
      <div className="relative mb-8" aria-hidden="true">
        <div className="absolute inset-0 translate-y-2 skew-y-3 rounded-3xl bg-candy-pop/30" />
        <div className="relative flex h-20 w-20 -skew-y-3 items-center justify-center rounded-3xl bg-candy-pop shadow-lg">
          <Mic className="h-9 w-9 -skew-y-0 text-primary-foreground" />
        </div>
      </div>
      <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
        visualingo
      </h1>
      <p className="mt-2 text-sm font-bold uppercase tracking-widest text-candy-deep">
        Master your vocabulary
      </p>
      <p className="mt-4 max-w-md text-lg text-muted-foreground">
        Describe illustrated scenes by speaking or typing. Get instant,
        rule-based feedback on your vocabulary and grammar.
      </p>

      <LevelSnapshot snapshot={snapshot} className="mt-8 w-full max-w-xs" />

      <div className="mt-10 flex w-full max-w-xs flex-col gap-4">
        <Link
          to="/play/tier"
          className="btn-candy inline-flex min-h-[3.5rem] items-center justify-center px-6 py-3 text-lg"
        >
          Start playing
        </Link>
        <Link
          to="/progress"
          className="inline-flex min-h-[3rem] items-center justify-center gap-2 rounded-2xl border-2 border-border bg-card px-6 py-3 text-base font-bold text-foreground transition-colors hover:bg-secondary"
        >
          <BarChart3 className="h-5 w-5" aria-hidden="true" />
          View progress
        </Link>
      </div>
    </main>
  );
}
