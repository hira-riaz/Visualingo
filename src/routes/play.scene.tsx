import { useEffect, useState } from "react";
import { Link, Navigate, createFileRoute, useNavigate } from "@tanstack/react-router";
import { Mic, Square, Keyboard, ArrowRight } from "lucide-react";

import { SceneImage } from "@/components/scene-image";
import { useGame } from "@/lib/game-store";
import { scoreScene } from "@/lib/scoring";
import { useSpeechRecognition } from "@/lib/use-speech-recognition";

export const Route = createFileRoute("/play/scene")({
  head: () => ({
    meta: [
      { title: "Describe the scene — visualingo" },
      {
        name: "description",
        content: "Speak or type your description of the illustrated scene.",
      },
      { property: "og:title", content: "Describe the scene — visualingo" },
      {
        property: "og:description",
        content: "Speak or type your description of the illustrated scene.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ScenePage,
});

function ScenePage() {
  const { session, submitResponse } = useGame();
  const navigate = useNavigate();
  const speech = useSpeechRecognition();
  const [typing, setTyping] = useState(false);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (!speech.supported) {
      setTyping(true);
    }
  }, [speech.supported]);

  if (!session?.category || session.scenes.length === 0) {
    return <MissingSession />;
  }

  const scene = session.scenes[session.sceneIndex];
  if (!scene) {
    return <MissingSession />;
  }

  const isLast = session.sceneIndex + 1 >= session.scenes.length;
  const progressText = `Scene ${session.sceneIndex + 1} of ${session.scenes.length}`;

  const handleSubmit = () => {
    const text = speech.transcript.trim();
    if (!text) return;
    const score = scoreScene(text, scene);
    speech.stop();
    setLeaving(true);
    window.setTimeout(() => {
      submitResponse(text, score);
      speech.setTranscript("");
      setLeaving(false);
      if (isLast) {
        navigate({ to: "/play/results" });
      }
    }, 280);
  };

  return (
    <main
      key={scene.scene_id}
      className={`mx-auto flex max-w-2xl flex-col gap-6 px-4 py-6 ${
        leaving ? "animate-exit" : "animate-enter"
      }`}
    >
      <div className="flex items-center justify-between">
        <span className="rounded-full bg-secondary px-3 py-1 text-xs font-bold text-secondary-foreground">
          {progressText}
        </span>
        <span className="text-sm font-bold text-foreground">
          {session.category.category}
        </span>
      </div>

      <SceneImage name={scene.display_name} sceneId={scene.scene_id} />

      <div className="rounded-[1.5rem] border border-border bg-card p-4 shadow-sm">
        <p className="text-sm leading-relaxed text-muted-foreground">
          {scene.explanation}
        </p>
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <label
            htmlFor="response"
            className="text-sm font-bold text-foreground"
          >
            Your description
          </label>
          <button
            type="button"
            onClick={() => {
              setTyping((v) => !v);
              speech.stop();
            }}
            className="inline-flex items-center gap-1.5 rounded-full bg-candy-soft px-3 py-1.5 text-xs font-bold text-candy-deep transition-colors hover:bg-candy-line"
          >
            {typing ? (
              <>
                <Mic className="h-4 w-4" aria-hidden="true" /> Use microphone
              </>
            ) : (
              <>
                <Keyboard className="h-4 w-4" aria-hidden="true" /> Type
                instead
              </>
            )}
          </button>
        </div>

        {!speech.supported && (
          <p className="text-xs text-muted-foreground">
            Speech recognition is not supported in this browser, so you can type
            your answer.
          </p>
        )}

        {typing ? (
          <textarea
            id="response"
            value={speech.transcript}
            onChange={(e) => speech.setTranscript(e.target.value)}
            placeholder="Describe what you see..."
            rows={4}
            className="w-full resize-none rounded-[1.5rem] border-2 border-input bg-card px-4 py-3 text-base text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        ) : (
          <div className="flex flex-col gap-3">
            <button
              type="button"
              onClick={speech.listening ? speech.stop : speech.start}
              className={`relative flex h-16 w-16 items-center justify-center self-center rounded-full transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                speech.listening
                  ? "bg-candy-pop text-primary-foreground shadow-[0_4px_0_0_var(--color-candy-shadow)]"
                  : "bg-card text-candy-deep shadow-[0_6px_0_0_var(--color-candy-line)] hover:bg-candy-soft active:translate-y-1 active:shadow-[0_2px_0_0_var(--color-candy-line)]"
              }`}
              aria-label={speech.listening ? "Stop listening" : "Start listening"}
            >
              {speech.listening ? (
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-candy-pop/30" />
              ) : null}
              {speech.listening ? (
                <Square className="h-6 w-6" aria-hidden="true" />
              ) : (
                <Mic className="h-6 w-6" aria-hidden="true" />
              )}
            </button>
            <p className="text-center text-sm font-bold text-muted-foreground">
              {speech.listening ? "Listening..." : "Tap the mic and speak"}
            </p>
            {speech.transcript && (
              <div className="rounded-[1.5rem] border border-border bg-muted p-4">
                <p className="text-sm text-foreground">{speech.transcript}</p>
              </div>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={handleSubmit}
          disabled={!speech.transcript.trim()}
          className="btn-candy inline-flex min-h-[3.25rem] items-center justify-center gap-2 px-6 py-3 text-base"
        >
          {isLast ? "Finish" : "Next scene"}
          <ArrowRight className="h-5 w-5" aria-hidden="true" />
        </button>

        {speech.error && (
          <p className="text-center text-sm text-destructive">
            Mic error: {speech.error}. You can type your answer instead.
          </p>
        )}
      </div>

      <div className="mt-2">
        <Link
          to="/play/category"
          className="text-sm font-bold text-muted-foreground transition-colors hover:text-foreground"
        >
          ← Change category
        </Link>
      </div>
    </main>
  );
}

function MissingSession() {
  return <Navigate to="/play/tier" />;
}
