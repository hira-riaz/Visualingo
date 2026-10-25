import { useMemo } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { format } from "date-fns";
import { Trash2 } from "lucide-react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { LevelBadge, TierPill } from "@/components/level-badge";
import { LevelSnapshot } from "@/components/level-snapshot";
import { useProgress } from "@/lib/use-progress";

export const Route = createFileRoute("/progress")({
  head: () => ({
    meta: [
      { title: "Your progress — visualingo" },
      {
        name: "description",
        content: "See your past CEFR estimates and practice history.",
      },
      { property: "og:title", content: "Your progress — visualingo" },
      {
        property: "og:description",
        content: "See your past CEFR estimates and practice history.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProgressPage,
});

const ROW_TONES = [
  "bg-sky-soft border-sky-line",
  "bg-lilac-soft border-lilac-line",
  "bg-mint-soft border-mint-line",
  "bg-honey-soft border-honey-line",
  "bg-rose-soft border-rose-line",
] as const;

function ProgressPage() {
  const { history, clear, snapshot } = useProgress();

  // The chart and the list read the same history — one source of truth.
  const chartData = useMemo(
    () =>
      [...history]
        .reverse()
        .map((record, index) => ({
          name: `#${index + 1}`,
          easy: record.matchedWords.filter((w) => w.tier === "easy").length,
          medium: record.matchedWords.filter((w) => w.tier === "medium").length,
          hard: record.matchedWords.filter((w) => w.tier === "hard").length,
        })),
    [history]
  );

  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">Your progress</h1>
        {history.length > 0 && (
          <button
            type="button"
            onClick={clear}
            className="inline-flex items-center gap-1.5 rounded-full bg-rose-soft px-3 py-1.5 text-xs font-bold text-rose-deep transition-colors hover:bg-rose-line"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            Clear
          </button>
        )}
      </div>

      <LevelSnapshot snapshot={snapshot} className="mt-6" />

      {history.length === 0 ? (
        <div className="mt-8 rounded-[2rem] border-2 border-lilac-line bg-lilac-soft p-8 text-center">
          <p className="text-muted-foreground">
            No practice history yet. Complete a round to see your results here.
          </p>
          <Link
            to="/play/tier"
            className="btn-candy mt-6 inline-flex min-h-[3rem] items-center justify-center px-6 py-2 text-sm"
          >
            Start your first round
          </Link>
        </div>
      ) : (
        <>
          {chartData.length > 1 && (
            <section className="mt-8">
              <h2 className="text-lg font-bold text-foreground">
                Vocabulary growth
              </h2>
              <p className="text-sm text-muted-foreground">
                Words you used per session, split by difficulty.
              </p>
              <div className="mt-4 h-56 w-full rounded-[1.5rem] border-2 border-border bg-card p-3">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.12} />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} width={24} />
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Line type="monotone" dataKey="easy" stroke="var(--color-mint-deep, #4b9e7f)" strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="medium" stroke="var(--color-sky-deep, #4d7fbd)" strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="hard" stroke="var(--color-rose-deep, #c0567c)" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </section>
          )}

          <section className="mt-8">
            <h2 className="text-lg font-bold text-foreground">Recent sessions</h2>
            <ul className="mt-4 space-y-3">
              {history.map((record, index) => (
                <li
                  key={record.id}
                  className={`rounded-[1.5rem] border-2 p-4 ${ROW_TONES[index % ROW_TONES.length]}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex flex-col gap-1">
                      <span className="font-bold text-foreground">
                        {record.category}
                        {record.tier ? ` · ${record.tier}` : ""}
                      </span>
                      {record.sceneNames.length > 0 && (
                        <span className="text-xs font-medium text-foreground/70">
                          {record.sceneNames.join(" · ")}
                        </span>
                      )}
                      <span className="text-xs font-medium text-muted-foreground">
                        {format(new Date(record.date), "MMM d, yyyy · h:mm a")}
                        {record.composite ? ` · score ${record.composite}` : ""}
                      </span>
                    </div>
                    <LevelBadge level={record.level} />
                  </div>

                  {record.matchedWords.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {record.matchedWords.map((w) => (
                        <TierPill key={`m-${w.word}`} tier={w.tier} label={w.word} />
                      ))}
                    </div>
                  )}

                  {record.bonusWords.length > 0 && (
                    <div className="mt-3">
                      <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                        Words you missed
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {record.bonusWords.map((w) => (
                          <TierPill key={`b-${w.word}`} tier={w.tier} label={w.word} />
                        ))}
                      </div>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </section>
        </>
      )}

      <div className="mt-6">
        <Link
          to="/"
          className="text-sm font-bold text-muted-foreground transition-colors hover:text-foreground"
        >
          ← Back home
        </Link>
      </div>
    </main>
  );
}
