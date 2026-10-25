import type { CefrLevel } from "@/lib/scoring";
import type { TierKey } from "@/content/types";

const LEVEL_STYLES: Record<
  CefrLevel,
  { bg: string; text: string; ring: string }
> = {
  A1: {
    bg: "bg-muted",
    text: "text-muted-foreground",
    ring: "ring-border",
  },
  A2: {
    bg: "bg-sky-soft",
    text: "text-sky-deep",
    ring: "ring-sky-line",
  },
  B1: {
    bg: "bg-mint-soft",
    text: "text-mint-deep",
    ring: "ring-mint-line",
  },
  B2: {
    bg: "bg-honey-soft",
    text: "text-honey-deep",
    ring: "ring-honey-line",
  },
  C1: {
    bg: "bg-candy-soft",
    text: "text-candy-deep",
    ring: "ring-candy-line",
  },
};

export function LevelBadge({ level }: { level: CefrLevel }) {
  const styles = LEVEL_STYLES[level] ?? LEVEL_STYLES.A1;
  return (
    <span
      className={`inline-flex h-11 w-11 items-center justify-center rounded-full text-sm font-bold ring-4 ${styles.bg} ${styles.text} ${styles.ring}`}
    >
      {level}
    </span>
  );
}

const TIER_STYLES: Record<TierKey, string> = {
  easy: "bg-mint-soft text-mint-deep",
  medium: "bg-honey-soft text-honey-deep",
  hard: "bg-rose-soft text-rose-deep",
};

export function TierDot({ tier }: { tier: TierKey }) {
  const styles: Record<TierKey, string> = {
    easy: "bg-mint-pop",
    medium: "bg-honey-pop",
    hard: "bg-rose-pop",
  };
  return (
    <span
      className={`inline-block h-2 w-2 rounded-full ${styles[tier]}`}
      aria-hidden="true"
    />
  );
}

export function TierPill({
  tier,
  label,
}: {
  tier: TierKey;
  label?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${TIER_STYLES[tier]}`}
    >
      <TierDot tier={tier} />
      {label ?? tier}
    </span>
  );
}
