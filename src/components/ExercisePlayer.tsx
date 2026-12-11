import { Captions, Maximize2, Minimize2, Pause, Play, RotateCcw } from "lucide-react";
import { type ReactNode, useEffect, useState } from "react";
import { Icon } from "./Icon";

/**
 * Exercise video, two players for the two modes of the exercise screen.
 * No video files yet: the exercise photo stands in, with a slow zoom while "playing"
 * so it doesn't read as a frozen frame. Swap the <img> for a <video> when clips exist.
 *
 * Controls, the same on both: Play / Pause in the middle, CC bottom right (the focus video also
 * has Full screen there). No sound button for now. Controls show only on a tap (see useControls).
 *
 * Scrims and chips on the video use graphite-900 directly (not a semantic role) on purpose:
 * they sit on a photo, so they must stay dark in both the light and the dark theme.
 */

/** How long controls stay up after a tap while the video plays. */
const CONTROLS_MS = 3000;

/** Length of the demo in the prototype (drives the progress line). */
const DEMO_SECONDS = 20;

const control =
  "flex size-48 items-center justify-center rounded-full bg-graphite-900/60 text-text-inverse active:bg-graphite-900/80";
const centreControl =
  "flex size-64 items-center justify-center rounded-full bg-graphite-900/60 text-text-inverse active:bg-graphite-900/80";

/**
 * Video controls show only on a tap. While playing they fade out after CONTROLS_MS; while paused
 * they stay up, so Play is always findable. Keyboard focus also shows them (focus-within in `fade`).
 */
function useControls(playing: boolean) {
  const [shown, setShown] = useState(false);
  const [tick, setTick] = useState(0); // bumped on every interaction, restarts the hide timer
  useEffect(() => {
    if (!shown || !playing) return;
    const t = setTimeout(() => setShown(false), CONTROLS_MS);
    return () => clearTimeout(t);
  }, [shown, playing, tick]);
  const visible = shown || !playing;
  return {
    visible,
    toggle: () => setShown((s) => !s),
    /** Keep them up after pressing one of the controls. */
    keep: () => {
      setShown(true);
      setTick((n) => n + 1);
    },
    fade: `transition-opacity duration-200 motion-reduce:transition-none focus-within:pointer-events-auto focus-within:opacity-100 ${
      visible ? "opacity-100" : "pointer-events-none opacity-0"
    }`,
  };
}

/** CC on or off. */
function useCaptions() {
  const [on, setOn] = useState(false);
  return { on, toggle: () => setOn((o) => !o) };
}

/**
 * The caption line, along the bottom. While the controls are up it makes room for the buttons in
 * the bottom right (`rightWhenControls`) instead of moving up into the Play / Pause in the middle.
 */
function CaptionLine({
  text,
  controlsUp,
  rightWhenControls,
}: {
  text: string;
  controlsUp: boolean;
  rightWhenControls: "right-72" | "right-120";
}) {
  return (
    <div
      className={`pointer-events-none absolute bottom-16 left-12 flex justify-center ${
        controlsUp ? rightWhenControls : "right-12"
      }`}
    >
      <p className="rounded-sm bg-graphite-900/75 px-12 py-4 text-center text-body text-text-inverse">{text}</p>
    </div>
  );
}

function CcButton({ on, onClick }: { on: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Captions"
      aria-pressed={on}
      className={`${control} ${on ? "ring-2 ring-text-inverse" : ""}`}
    >
      <Icon icon={Captions} />
    </button>
  );
}

/**
 * Learn mode: the demo. Framed (inset, rounded), with a "Demo" label at all times.
 * Plays once, never loops: idle → "Play demo" → playing (progress line; tap for Pause in the middle
 * and CC) → ended ("Watch again"; the screen's "Start exercise" is the next step). No full screen for the demo.
 * The screen's "Start exercise" stays the one primary action.
 */
export function DemoPlayer({
  image,
  imagePosition = "50% 50%",
  title,
  caption,
}: {
  image: string;
  imagePosition?: string;
  title: string;
  /** Sample caption line shown when CC is on (no real captions yet). */
  caption: string;
}) {
  const [state, setState] = useState<"idle" | "playing" | "paused" | "ended">("idle");
  // Bumped on "Watch again" so the zoom and the progress line restart from zero.
  const [run, setRun] = useState(0);
  const playing = state === "playing";
  const started = state !== "idle";
  const runState = playing ? "running" : "paused";
  const controls = useControls(playing);
  const cc = useCaptions();

  function watchAgain() {
    setRun((r) => r + 1);
    setState("playing");
  }

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-graphite-900">
      <img
        key={`img-${run}`}
        src={image}
        alt={`${title}, demo video`}
        className="absolute inset-0 size-full object-cover"
        style={{
          objectPosition: imagePosition,
          animation: started ? `demo-zoom ${DEMO_SECONDS}s linear forwards` : undefined,
          animationPlayState: runState,
        }}
      />

      <span className="absolute top-12 left-12 rounded-full bg-graphite-900/70 px-8 py-2 text-label text-text-inverse">
        Demo
      </span>

      {playing && (
        <>
          {/* Tapping the video shows or hides the controls. */}
          <button
            type="button"
            onClick={controls.toggle}
            aria-label="Show video controls"
            tabIndex={-1}
            className="absolute inset-0"
          />
          <div className={`absolute inset-0 m-auto size-64 ${controls.fade}`}>
            <button type="button" onClick={() => setState("paused")} aria-label="Pause demo" className={centreControl}>
              <Icon icon={Pause} size={32} filled />
            </button>
          </div>
          <div className={`absolute right-12 bottom-16 ${controls.fade}`}>
            <CcButton
              on={cc.on}
              onClick={() => {
                cc.toggle();
                controls.keep();
              }}
            />
          </div>
        </>
      )}

      {playing && cc.on && <CaptionLine text={caption} controlsUp={controls.visible} rightWhenControls="right-72" />}

      {(state === "idle" || state === "paused") && (
        <button
          type="button"
          onClick={() => setState("playing")}
          className="absolute inset-0 flex items-center justify-center"
        >
          <span className="flex h-48 items-center gap-8 rounded-full bg-surface-card px-24 text-body-emphasized text-text-primary shadow-card">
            <Icon icon={Play} size={18} filled className="text-action-primary" />
            {state === "idle" ? "Play demo" : "Resume demo"}
          </span>
        </button>
      )}

      {state === "ended" && (
        <div className="absolute inset-0 flex items-center justify-center bg-graphite-900/60">
          <button
            type="button"
            onClick={watchAgain}
            className="flex h-48 items-center gap-8 rounded-full border border-text-inverse px-24 text-body-emphasized text-text-inverse active:bg-graphite-900/40"
          >
            <Icon icon={RotateCcw} size={18} />
            Watch again
          </button>
        </div>
      )}

      {/* Progress line along the bottom; its animation ending is the demo ending. */}
      {started && (
        <div className="absolute inset-x-0 bottom-0 h-4 bg-text-inverse/30">
          <div
            key={`bar-${run}`}
            className="h-full origin-left bg-action-primary"
            style={{ animation: `demo-progress ${DEMO_SECONDS}s linear forwards`, animationPlayState: runState }}
            onAnimationEnd={() => setState("ended")}
          />
        </div>
      )}
    </div>
  );
}

/**
 * Doing mode (dark screen, "focus"): the same demo as a guide. Full width, loops while the set runs.
 * The name and Close live in the screen's top bar, not on the video. Tap for Play / Pause in the
 * middle and CC + Full screen bottom right. Full screen fills the nearest relative ancestor (the
 * screen's <main>), inside the phone frame, with the screen's actions (`footer`) along the bottom,
 * so "It hurts" is always reachable. Escape or Minimise leaves it.
 */
export function GuidePlayer({
  image,
  imagePosition = "50% 50%",
  title,
  caption,
  playing,
  onPlayingChange,
  fullscreen,
  onFullscreenChange,
  footer,
}: {
  image: string;
  imagePosition?: string;
  title: string;
  /** Sample caption line shown when CC is on (no real captions yet). */
  caption: string;
  playing: boolean;
  onPlayingChange: (playing: boolean) => void;
  fullscreen: boolean;
  onFullscreenChange: (fullscreen: boolean) => void;
  footer?: ReactNode;
}) {
  const controls = useControls(playing);
  const cc = useCaptions();

  useEffect(() => {
    if (!fullscreen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onFullscreenChange(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [fullscreen, onFullscreenChange]);

  const video = (
    <>
      <img
        src={image}
        alt={`${title}, demo video on repeat`}
        className={`absolute inset-0 size-full ${fullscreen ? "object-contain" : "object-cover"}`}
        style={{
          objectPosition: fullscreen ? "50% 50%" : imagePosition,
          animation: "guide-loop 6s ease-in-out infinite alternate",
          animationPlayState: playing ? "running" : "paused",
        }}
      />
      {/* Tapping the video shows or hides the controls; it doesn't pause on its own. */}
      <button
        type="button"
        onClick={controls.toggle}
        aria-label="Show video controls"
        tabIndex={-1}
        className="absolute inset-0"
      />

      {cc.on && <CaptionLine text={caption} controlsUp={controls.visible} rightWhenControls="right-120" />}

      <div className={`absolute inset-0 m-auto size-64 ${controls.fade}`}>
        <button
          type="button"
          onClick={() => {
            onPlayingChange(!playing);
            controls.keep();
          }}
          aria-label={playing ? "Pause video" : "Play video"}
          className={centreControl}
        >
          <Icon icon={playing ? Pause : Play} size={32} filled />
        </button>
      </div>

      <div className={`absolute right-12 bottom-16 flex gap-8 ${controls.fade}`}>
        <CcButton
          on={cc.on}
          onClick={() => {
            cc.toggle();
            controls.keep();
          }}
        />
        <button
          type="button"
          onClick={() => {
            onFullscreenChange(!fullscreen);
            controls.keep();
          }}
          aria-label={fullscreen ? "Exit full screen" : "Full screen"}
          className={control}
        >
          <Icon icon={fullscreen ? Minimize2 : Maximize2} />
        </button>
      </div>
    </>
  );

  return (
    <>
      <div className="relative aspect-video w-full overflow-hidden bg-graphite-900">{!fullscreen && video}</div>
      {fullscreen && (
        <div
          role="dialog"
          aria-label={`${title} video, full screen`}
          className="absolute inset-0 z-30 flex flex-col bg-graphite-900"
        >
          <div className="relative flex-1 overflow-hidden">{video}</div>
          {footer && <div className="shrink-0 px-16 pt-12 pb-24">{footer}</div>}
        </div>
      )}
    </>
  );
}
