import { Link, Navigate, createFileRoute, useNavigate } from "@tanstack/react-router";
import { categories } from "@/content/registry";
import { useGame } from "@/lib/game-store";

export const Route = createFileRoute("/play/category")({
  head: () => ({
    meta: [
      { title: "Choose a category — visualingo" },
      {
        name: "description",
        content: "Pick a scene category and start describing.",
      },
      { property: "og:title", content: "Choose a category — visualingo" },
      {
        property: "og:description",
        content: "Pick a scene category and start describing.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CategoryPage,
});

const CATEGORY_TONES = [
  { card: "bg-sky-soft border-sky-line", tile: "bg-card", a: "bg-sky-pop/60", b: "bg-sky-pop/25" },
  { card: "bg-lilac-soft border-lilac-line", tile: "bg-card", a: "bg-lilac-pop/60", b: "bg-lilac-pop/25" },
  { card: "bg-mint-soft border-mint-line", tile: "bg-card", a: "bg-mint-pop/60", b: "bg-mint-pop/25" },
  { card: "bg-honey-soft border-honey-line", tile: "bg-card", a: "bg-honey-pop/60", b: "bg-honey-pop/25" },
] as const;

function CategoryPage() {
  const { session, chooseCategory } = useGame();
  const navigate = useNavigate();

  if (!session) {
    return <MissingSession />;
  }

  const available = categories.filter((category) =>
    category.tier_available_in.includes(session.tier)
  );

  const selectCategory = (category: (typeof categories)[number]) => {
    chooseCategory(category);
    navigate({ to: "/play/scene" });
  };

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-bold text-foreground">Pick a category</h1>
      <p className="mt-2 text-muted-foreground">
        Scene sets available for the {session.tier} level. Choose one and start
        describing.
      </p>
      <div className="mt-6 grid max-w-md grid-cols-2 gap-4">
        {available.map((category, index) => {
          const tone = CATEGORY_TONES[index % CATEGORY_TONES.length]!;
          return (
            <button
              key={category.category}
              onClick={() => selectCategory(category)}
              className={`flex flex-col items-start gap-3 rounded-[2rem] border-2 p-4 text-left shadow-sm transition-transform hover:-translate-y-0.5 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${tone.card}`}
            >
              <span
                className={`flex aspect-square w-full items-center justify-center rounded-2xl shadow-sm ${tone.tile}`}
                aria-hidden="true"
              >
                <span className="relative block h-12 w-12">
                  <span
                    className={`absolute inset-0 translate-y-2 skew-y-6 rounded-xl ${tone.b}`}
                  />
                  <span
                    className={`absolute inset-0 -translate-y-1 -skew-y-6 rounded-xl ${tone.a}`}
                  />
                </span>
              </span>
              <span className="text-base font-bold text-foreground">
                {category.category}
              </span>
              <span className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
                {category.scenes.length} scenes
              </span>
            </button>
          );
        })}
      </div>
      <div className="mt-6">
        <Link
          to="/play/tier"
          className="text-sm font-bold text-muted-foreground transition-colors hover:text-foreground"
        >
          ← Change level
        </Link>
      </div>
    </main>
  );
}

function MissingSession() {
  return <Navigate to="/play/tier" />;
}
