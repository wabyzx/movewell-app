import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import { Icon } from "./Icon";

/**
 * Exercise player, from P04's video area: the patient follows it while doing the set
 * (it is the exercise, not a demo). No video file yet, so the exercise photo stands in for it.
 * - ready: big Play in the middle; pressing it starts the exercise (same as the Start button).
 * - playing: exercise name and set in the top-left corner, Mute and Pause top-right.
 * - paused: the same overlay, with a "Paused" Play in the middle to carry on.
 */
export function ExercisePlayer({
  image,
  imagePosition = "50% 50%",
  title,
  setLabel,
  state,
  muted,
  onStart,
  onTogglePause,
  onToggleMute,
}: {
  image: string;
  imagePosition?: string;
  title: string;
  setLabel: string;
  state: "ready" | "playing" | "paused";
  muted: boolean;
  onStart: () => void;
  onTogglePause: () => void;
  onToggleMute: () => void;
}) {
  const overlayButton =
    "flex size-48 items-center justify-center rounded-full bg-text-primary/60 text-text-inverse active:bg-text-primary/80";

  return (
    <div className="relative aspect-video w-full shrink-0 overflow-hidden bg-text-primary">
      <img
        src={image}
        alt={`${title} video`}
        className="absolute inset-0 size-full object-cover"
        style={{ objectPosition: imagePosition }}
      />

      {state === "ready" && (
        <button
          type="button"
          onClick={onStart}
          aria-label={`Start ${title}`}
          className="absolute inset-0 flex items-center justify-center"
        >
          <span className="flex size-64 items-center justify-center rounded-full bg-text-inverse/88 shadow-card">
            <Icon icon={Play} size={24} filled className="ml-2 text-text-primary" />
          </span>
        </button>
      )}

      {state !== "ready" && (
        <>
          {state === "paused" && (
            <button
              type="button"
              onClick={onTogglePause}
              aria-label="Carry on"
              className="absolute inset-0 flex flex-col items-center justify-center gap-8 bg-text-primary/45"
            >
              <span className="flex size-64 items-center justify-center rounded-full bg-text-inverse/88 shadow-card">
                <Icon icon={Play} size={24} filled className="ml-2 text-text-primary" />
              </span>
              <span className="text-body-emphasized text-text-inverse">Paused</span>
            </button>
          )}
          <div className="absolute top-12 left-12 flex flex-col rounded-sm bg-text-primary/60 px-12 py-8">
            <span className="text-subtitle text-text-inverse">{title}</span>
            <span className="text-body-small text-text-inverse">{setLabel}</span>
          </div>
          <div className="absolute top-12 right-12 flex gap-8">
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? "Sound on" : "Mute"}
              className={overlayButton}
            >
              <Icon icon={muted ? VolumeX : Volume2} />
            </button>
            <button
              type="button"
              onClick={onTogglePause}
              aria-label={state === "paused" ? "Carry on" : "Pause"}
              className={overlayButton}
            >
              <Icon icon={state === "paused" ? Play : Pause} filled={state === "paused"} />
            </button>
          </div>
        </>
      )}
    </div>
  );
}
