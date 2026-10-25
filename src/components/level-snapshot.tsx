import { LevelBadge } from "@/components/level-badge";
import type { RollingSnapshot } from "@/lib/use-progress";

export function LevelSnapshot({
  snapshot,
  className = "",
}: {
  snapshot: RollingSnapshot;
  className?: string;
}) {
  if (!snapshot.level || snapshot.sessionsUsed === 0) return null;
  return (
    <div
      className={`flex items-center gap-3 rounded-[1.5rem] border-2 border-border bg-card px-5 py-4 ${className}`}
    >
      <LevelBadge level={snapshot.level} />
      <div className="text-left">
        <p className="text-sm font-bold text-foreground">
          Current level: {snapshot.level}
        </p>
        <p className="text-xs font-medium text-muted-foreground">
          Based on your last {snapshot.sessionsUsed}{" "}
          {snapshot.sessionsUsed === 1 ? "session" : "sessions"}
        </p>
      </div>
    </div>
  );
}
