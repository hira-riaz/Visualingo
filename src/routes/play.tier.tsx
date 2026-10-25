import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useGame } from "@/lib/game-store";

export const Route = createFileRoute("/play/tier")({
  head: () => ({
    meta: [
      { title: "Choose a level — visualingo" },
      {
        name: "description",
        content: "Pick an easy, moderate, or difficult tier to match your current English level.",
      },
      { property: "og:title", content: "Choose a level — visualingo" },
      {
        property: "og:description",
        content: "Pick an easy, moderate, or difficult tier to match your current English level.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: TierPage,
});

const TIERS = [
  {
    id: "easy",
    label: "Easy",
    description: "Core vocabulary and simple everyday scenes.",
    card: "bg-mint-soft border-mint-line",
    icon: "bg-mint-pop/20",
    shape: "rounded bg-mint-pop",
    text: "text-mint-deep",
  },
  {
    id: "moderate",
    label: "Moderate",
    description: "A broader range of words and slightly more detail.",
    card: "bg-honey-soft border-honey-line",
    icon: "bg-honey-pop/20",
    shape: "rotate-45 rounded bg-honey-pop",
    text: "text-honey-deep",
  },
  {
    id: "difficult",
    label: "Difficult",
    description: "Advanced vocabulary and richer descriptions.",
    card: "bg-rose-soft border-rose-line",
    icon: "bg-rose-pop/20",
    shape: "rounded-full bg-rose-pop",
    text: "text-rose-deep",
  },
];

function TierPage() {
  const { startTier } = useGame();
  const navigate = useNavigate();

  const selectTier = (tier: string) => {
    startTier(tier);
    navigate({ to: "/play/category" });
  };

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-bold text-foreground">Choose your level</h1>
      <p className="mt-2 text-muted-foreground">
        This only affects which scenes are shown, not how your response is
        scored.
      </p>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {TIERS.map((tier) => (
          <button
            key={tier.id}
            onClick={() => selectTier(tier.id)}
            className={`flex flex-col items-center gap-3 rounded-[2rem] border-2 p-6 text-center shadow-sm transition-transform hover:-translate-y-0.5 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${tier.card}`}
          >
            <span
              className={`flex h-12 w-12 items-center justify-center rounded-2xl ${tier.icon}`}
              aria-hidden="true"
            >
              <span className={`block h-5 w-5 ${tier.shape}`} />
            </span>
            <span className={`text-lg font-bold ${tier.text}`}>
              {tier.label}
            </span>
            <span className="text-sm text-muted-foreground">
              {tier.description}
            </span>
          </button>
        ))}
      </div>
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
