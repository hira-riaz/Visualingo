const SCENE_IMAGES = import.meta.glob<string>("../assets/scenes/*.jpg", {
  eager: true,
  import: "default",
  query: "?url",
});

function imageFor(sceneId?: string) {
  if (!sceneId) return undefined;
  const key = Object.keys(SCENE_IMAGES).find((path) =>
    path.endsWith(`/${sceneId}.jpg`),
  );
  return key ? SCENE_IMAGES[key] : undefined;
}

const TONES = [
  { bg: "bg-sky-soft", a: "bg-sky-pop/70", b: "bg-sky-pop/30" },
  { bg: "bg-lilac-soft", a: "bg-lilac-pop/70", b: "bg-lilac-pop/30" },
  { bg: "bg-mint-soft", a: "bg-mint-pop/70", b: "bg-mint-pop/30" },
  { bg: "bg-honey-soft", a: "bg-honey-pop/70", b: "bg-honey-pop/30" },
  { bg: "bg-rose-soft", a: "bg-rose-pop/70", b: "bg-rose-pop/30" },
] as const;

function toneFor(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  }
  return TONES[hash % TONES.length]!;
}

export function SceneImage({
  name,
  sceneId,
  className,
}: {
  name: string;
  sceneId?: string;
  className?: string;
}) {
  const tone = toneFor(name);
  const src = imageFor(sceneId);

  if (src) {
    return (
      <div
        className={`relative overflow-hidden rounded-[2rem] ${tone.bg} ${className ?? ""}`}
      >
        <img
          src={src}
          alt={`Illustration of ${name}`}
          width={1024}
          height={576}
          className="aspect-video w-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-[2rem] ${tone.bg} ${className ?? ""}`}
      role="img"
      aria-label={`Illustration placeholder for ${name}`}
    >
      {/* Isometric geometric placeholder */}
      <div className="relative h-20 w-20" aria-hidden="true">
        <div
          className={`absolute inset-0 translate-y-3 skew-y-6 rounded-2xl ${tone.b}`}
        />
        <div
          className={`absolute inset-0 -translate-y-1 -skew-y-6 rounded-2xl shadow-lg ${tone.a}`}
        />
      </div>
      <p className="absolute bottom-4 px-4 text-center text-sm font-bold text-foreground/60">
        {name}
      </p>
    </div>
  );
}
