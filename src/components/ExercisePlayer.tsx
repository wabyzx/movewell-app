import { Maximize2, Minimize2, Pause, Play } from "lucide-react";
import { useEffect, type ReactNode } from "react";
import { Icon } from "./Icon";

/**
 * Exercise player: the patient follows it while doing the set (it is the exercise, not a demo).
 * No video file yet, so the exercise photo stands in for it.
 * - Stopped: the big round Play in the middle.
 * - Playing: Pause and Fullscreen top-right; tapping the video pauses it too.
 * Playing never changes anything else on the screen.
 * - Fullscreen fills the nearest relative ancestor (the screen's <main>), inside the phone frame,
 *   with the screen's actions (footer) along the bottom.
 */
export function ExercisePlayer({
  image,
  imagePosition = "50% 50%",
  title,
  playing,
  fullscreen,
  onPlayingChange,
  onFullscreenChange,
  footer,
}: {
  image: string;
  imagePosition?: string;
  title: string;
  playing: boolean;
  fullscreen: boolean;
  onPlayingChange: (playing: boolean) => void;
  onFullscreenChange: (fullscreen: boolean) => void;
  /** Shown along the bottom in full screen, so the exercise actions (and "It hurts") are always there. */
  footer?: ReactNode;
}) {
  useEffect(() => {
    if (!fullscreen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onFullscreenChange(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [fullscreen, onFullscreenChange]);

  const control =
    "flex size-48 items-center justify-center rounded-full bg-text-primary/60 text-text-inverse active:bg-text-primary/80";

  const video = (
    <>
      <img
        src={image}
        alt={`${title} video`}
        className={`absolute inset-0 size-full ${fullscreen ? "object-contain" : "object-cover"}`}
        style={{ objectPosition: fullscreen ? "50% 50%" : imagePosition }}
      />
      {playing ? (
        <>
          <button
            type="button"
            onClick={() => onPlayingChange(false)}
            aria-label="Pause video"
            tabIndex={-1}
            className="absolute inset-0"
          />
          <div className="absolute top-12 right-12 flex gap-8">
            <button type="button" onClick={() => onPlayingChange(false)} aria-label="Pause video" className={control}>
              <Icon icon={Pause} filled />
            </button>
            <button
              type="button"
              onClick={() => onFullscreenChange(!fullscreen)}
              aria-label={fullscreen ? "Exit full screen" : "Full screen"}
              className={control}
            >
              <Icon icon={fullscreen ? Minimize2 : Maximize2} />
            </button>
          </div>
        </>
      ) : (
        <button
          type="button"
          onClick={() => onPlayingChange(true)}
          aria-label={`Play ${title} video`}
          className="absolute inset-0 flex items-center justify-center"
        >
          <span className="flex size-64 items-center justify-center rounded-full bg-text-inverse/88 shadow-card">
            <Icon icon={Play} size={24} filled className="ml-2 text-text-primary" />
          </span>
        </button>
      )}
      {fullscreen && !playing && (
        <button
          type="button"
          onClick={() => onFullscreenChange(false)}
          aria-label="Exit full screen"
          className={`absolute top-12 right-12 ${control}`}
        >
          <Icon icon={Minimize2} />
        </button>
      )}
    </>
  );

  return (
    <>
      <div className="relative aspect-video w-full shrink-0 overflow-hidden bg-text-primary">
        {!fullscreen && video}
      </div>
      {fullscreen && (
        <div
          role="dialog"
          aria-label={`${title} video, full screen`}
          className="absolute inset-0 z-30 flex flex-col bg-text-primary"
        >
          <div className="relative flex-1">{video}</div>
          {footer && <div className="shrink-0 px-16 pt-12 pb-24">{footer}</div>}
        </div>
      )}
    </>
  );
}
