import { Captions, Maximize2, Minimize2, Pause, Play, RotateCcw } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { Icon } from "./Icon";
import { SegmentBar } from "./SegmentBar";

/**
 * Exercise video, two players for the two modes of the exercise screen.
 * No video files yet: the exercise photo stands in, with a slow zoom while "playing"
 * so it doesn't read as a frozen frame. Swap the <img> for a <video> when clips exist.
 *
 * Controls, the same on both: tap the video and they fade in over a dimmed video
 * (`overlay-scrim` at 60%, the darkest the token allows). Plain white icons, no circles behind them (the dimming gives the
 * contrast): Play / Pause in the middle; near the bottom a row with the elapsed time on the left
 * and the length, CC and Full screen on the right, over a progress bar with a dot, inset from the
 * edges. They fade out after CONTROLS_MS while playing and stay up while paused.
 * No sound button for now.
 *
 * Full screen (both players) turns to landscape: the video is rotated -90° inside the phone, and on
 * desktop the phone frame itself turns 90° (index.css, `[data-fullscreen]`), so the phone lies on its
 * side with the video upright. Escape or Exit full screen leaves it.
 *
 * Labels on the video use graphite-900 directly (not a semantic role) on purpose:
 * they sit on a photo, so they must stay dark in both the light and the dark theme.
 */

/** How long controls stay up after a tap while the video plays. */
const CONTROLS_MS = 3000;

/** Length of the demo (and of one loop of the guide) in the prototype. */
const DEMO_SECONDS = 20;

/** Plain icon button on the dimmed video: no circle, only a soft press. */
const iconButton =
  "flex size-48 items-center justify-center rounded-full text-text-inverse active:bg-overlay-scrim/30";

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
    // Keyboard focus (focus-visible, not the focus a tap leaves behind) keeps them up; the Scrim follows the same
    // rule through the `group/video` container, so the icons and the dim always fade out together.
    fade: `transition-opacity duration-200 motion-reduce:transition-none has-[:focus-visible]:pointer-events-auto has-[:focus-visible]:opacity-100 ${
      visible ? "opacity-100" : "pointer-events-none opacity-0"
    }`,
  };
}

/**
 * Prototype clock for the stand-in video: seconds played. The demo stops at the end (`onEnd`);
 * the guide loops. `resetKey` starts it over (Watch again).
 */
function usePlayClock(
  playing: boolean,
  { loop, resetKey = 0, onEnd }: { loop: boolean; resetKey?: number; onEnd?: () => void },
) {
  const [elapsed, setElapsed] = useState(0);
  const endRef = useRef(onEnd);
  useEffect(() => {
    endRef.current = onEnd;
  });
  useEffect(() => setElapsed(0), [resetKey]);
  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      setElapsed((e) => {
        const next = e + 0.25;
        return loop ? next % DEMO_SECONDS : Math.min(next, DEMO_SECONDS);
      });
    }, 250);
    return () => clearInterval(id);
  }, [playing, loop]);
  useEffect(() => {
    if (!loop && elapsed >= DEMO_SECONDS) endRef.current?.();
  }, [elapsed, loop]);
  return elapsed;
}

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/** Escape leaves full screen. */
function useEscape(active: boolean, onEscape: () => void) {
  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onEscape();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, onEscape]);
}

/** CC on or off. */
function useCaptions() {
  const [on, setOn] = useState(false);
  return { on, toggle: () => setOn((o) => !o) };
}

/** The caption line, along the bottom. Hidden while the controls are up (the time row is there). */
function CaptionLine({ text }: { text: string }) {
  return (
    <div className="pointer-events-none absolute inset-x-12 bottom-16 flex justify-center">
      <p className="rounded-sm bg-graphite-900/75 px-12 py-4 text-center text-body text-text-inverse">{text}</p>
    </div>
  );
}

/** Dims the whole video while the controls are up. Never catches taps (the tap layer is under it). */
function Scrim({ visible }: { visible: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 bg-overlay-scrim/60 transition-opacity duration-200 motion-reduce:transition-none group-has-[:focus-visible]/video:opacity-100 ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    />
  );
}

/** Play / Pause in the middle: a plain icon, no circle. */
function CentrePlay({ playing, onClick, fade }: { playing: boolean; onClick: () => void; fade: string }) {
  return (
    <div className={`absolute inset-0 m-auto size-64 ${fade}`}>
      <button
        type="button"
        onClick={onClick}
        aria-label={playing ? "Pause video" : "Play video"}
        className="flex size-64 items-center justify-center rounded-full text-text-inverse active:bg-overlay-scrim/30"
      >
        <Icon icon={playing ? Pause : Play} size={32} filled />
      </button>
    </div>
  );
}

/**
 * Bottom controls: elapsed time on the left, then the length, CC and Full screen on the right,
 * over a progress bar with a dot. The whole block is lifted and inset from the video's edges
 * (more in full screen).
 */
function BottomControls({
  elapsed,
  fade,
  captions,
  onCaptions,
  fullscreen,
  onFullscreen,
}: {
  elapsed: number;
  fade: string;
  captions: boolean;
  onCaptions: () => void;
  fullscreen: boolean;
  onFullscreen: () => void;
}) {
  const progress = `${(elapsed / DEMO_SECONDS) * 100}%`;
  return (
    // Lifted and inset from the edges; more in full screen, clear of the rounded corners and the home bar.
    <div className={`absolute ${fullscreen ? "inset-x-24 bottom-24" : "inset-x-12 bottom-12"} ${fade}`}>
      <div className="flex items-center gap-4">
        <span className="flex-1 text-label text-text-inverse tabular-nums">{clock(elapsed)}</span>
        <span className="pr-4 text-label text-text-inverse tabular-nums">{clock(DEMO_SECONDS)}</span>
        <button
          type="button"
          onClick={onCaptions}
          aria-label="Captions"
          aria-pressed={captions}
          className={`relative ${iconButton}`}
        >
          <Icon icon={Captions} />
          {/* On: a short line under the icon (no circle). */}
          {captions && <span className="absolute bottom-8 h-2 w-16 rounded-full bg-text-inverse" />}
        </button>
        <button
          type="button"
          onClick={onFullscreen}
          aria-label={fullscreen ? "Exit full screen" : "Full screen"}
          className={iconButton}
        >
          <Icon icon={fullscreen ? Minimize2 : Maximize2} />
        </button>
      </div>
      <div
        role="progressbar"
        aria-label="Video progress"
        aria-valuemin={0}
        aria-valuemax={DEMO_SECONDS}
        aria-valuenow={Math.round(elapsed)}
        className="relative h-12"
      >
        <div className="absolute inset-x-0 top-1/2 h-4 -translate-y-1/2 bg-text-inverse/30">
          <div className="h-full bg-action-primary" style={{ width: progress }} />
        </div>
        <span
          className="absolute top-1/2 size-12 -translate-x-1/2 -translate-y-1/2 rounded-full bg-text-inverse"
          style={{ left: progress }}
        />
      </div>
    </div>
  );
}

/** Full screen: covers the screen's <main>; the inner layer is turned -90° so it reads as landscape. */
function Landscape({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div
      role="dialog"
      aria-label={label}
      data-fullscreen
      className="absolute inset-0 z-30 overflow-hidden bg-graphite-900 [container-type:size]"
    >
      <div className="group/video absolute top-full left-0 h-[100cqw] w-[100cqh] origin-top-left -rotate-90 overflow-hidden">
        {children}
      </div>
    </div>
  );
}

/**
 * Learn mode: the demo. Framed (inset, rounded), with a "Demo" label at all times.
 * Plays once, never loops: idle → "Play demo" → playing (thin progress line; tap for the controls)
 * → ended ("Watch again"; the screen's "Start exercise" is the next step).
 */
export function DemoPlayer({
  image,
  imagePosition = "50% 50%",
  title,
  caption,
  actions,
}: {
  image: string;
  imagePosition?: string;
  title: string;
  /** Sample caption line shown when CC is on (no real captions yet). */
  caption: string;
  /** The screen's primary action (Start exercise), shown top right in full screen. Leave out for look-only. */
  actions?: ReactNode;
}) {
  const [state, setState] = useState<"idle" | "playing" | "paused" | "ended">("idle");
  // Bumped on "Watch again" so the zoom and the clock restart from zero.
  const [run, setRun] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const playing = state === "playing";
  const started = state !== "idle";
  const controls = useControls(playing);
  const cc = useCaptions();
  const elapsed = usePlayClock(playing, { loop: false, resetKey: run, onEnd: () => setState("ended") });
  useEscape(fullscreen, () => setFullscreen(false));

  function watchAgain() {
    setRun((r) => r + 1);
    setState("playing");
  }

  const video = (
    <>
      <img
        key={`img-${run}`}
        src={image}
        alt={`${title}, demo video`}
        className="absolute inset-0 size-full object-cover"
        style={{
          objectPosition: fullscreen ? "50% 50%" : imagePosition,
          animation: started ? `demo-zoom ${DEMO_SECONDS}s linear forwards` : undefined,
          animationPlayState: playing ? "running" : "paused",
        }}
      />

      {playing && (
        // Tapping the video shows or hides the controls.
        <button
          type="button"
          onClick={controls.toggle}
          aria-label="Show video controls"
          tabIndex={-1}
          className="absolute inset-0"
        />
      )}
      {started && state !== "ended" && <Scrim visible={controls.visible} />}
      {playing && cc.on && !controls.visible && <CaptionLine text={caption} />}
      {playing && <CentrePlay playing onClick={() => setState("paused")} fade={controls.fade} />}

      {/* In full screen, inset like the bottom row, clear of the phone's rounded corner. */}
      <span
        className={`absolute ${fullscreen ? "top-16 left-24" : "top-12 left-12"} rounded-full bg-graphite-900/70 px-8 py-2 text-label text-text-inverse`}
      >
        Demo
      </span>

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
        <div className="absolute inset-0 flex items-center justify-center bg-overlay-scrim/60">
          <button
            type="button"
            onClick={watchAgain}
            className="flex h-48 items-center gap-8 rounded-full border border-text-inverse px-24 text-body-emphasized text-text-inverse active:bg-overlay-scrim/30"
          >
            <Icon icon={RotateCcw} size={18} />
            Watch again
          </button>
        </div>
      )}

      {/* Thin progress line while the controls are hidden. */}
      {playing && !controls.visible && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-4 bg-text-inverse/30">
          <div className="h-full bg-action-primary" style={{ width: `${(elapsed / DEMO_SECONDS) * 100}%` }} />
        </div>
      )}

      {/* Controls row once started; while paused or ended it stays up, so CC and Exit full screen stay reachable. */}
      {started && (
        <BottomControls
          elapsed={elapsed}
          fade={controls.fade}
          captions={cc.on}
          onCaptions={() => {
            cc.toggle();
            controls.keep();
          }}
          fullscreen={fullscreen}
          onFullscreen={() => {
            setFullscreen((f) => !f);
            controls.keep();
          }}
        />
      )}

      {/* Full screen hides the screen's "Start exercise", so it comes along, top right like the focus video's
          actions. Same fade as the controls; at the end it stays up next to "Watch again". Last, so it sits above. */}
      {fullscreen && actions && <div className={`absolute top-16 right-16 w-1/4 ${controls.fade}`}>{actions}</div>}
    </>
  );

  return (
    <>
      <div className="group/video relative aspect-video w-full overflow-hidden rounded-lg bg-graphite-900">
        {!fullscreen && video}
      </div>
      {fullscreen && <Landscape label={`${title} demo, full screen`}>{video}</Landscape>}
    </>
  );
}

/**
 * Doing mode (dark screen, "focus"): the same demo as a guide, full width, looping while the set runs.
 * The name and Close live in the screen's top bar. With the controls hidden the video is clean.
 *
 * Full screen: the video fills it with nothing fixed on top. A tap brings everything up over the
 * dimmed video: name + "Set 1 of 3" with the segment bar (as on the screen) top left, the screen's
 * actions (`actions`: It hurts, Set done) top right, Play / Pause in the middle and the bottom
 * controls. All of it fades out together; it stays up while paused.
 */
export function GuidePlayer({
  image,
  imagePosition = "50% 50%",
  title,
  caption,
  set,
  sets,
  playing,
  onPlayingChange,
  fullscreen,
  onFullscreenChange,
  actions,
}: {
  image: string;
  imagePosition?: string;
  title: string;
  /** Sample caption line shown when CC is on (no real captions yet). */
  caption: string;
  set: number;
  sets: number;
  playing: boolean;
  onPlayingChange: (playing: boolean) => void;
  fullscreen: boolean;
  onFullscreenChange: (fullscreen: boolean) => void;
  /** The screen's doing actions, shown top right in full screen. */
  actions: ReactNode;
}) {
  const controls = useControls(playing);
  const cc = useCaptions();
  const elapsed = usePlayClock(playing, { loop: true });
  useEscape(fullscreen, () => onFullscreenChange(false));

  const video = (
    <>
      <img
        src={image}
        alt={`${title}, demo video on repeat`}
        className="absolute inset-0 size-full object-cover"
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
      <Scrim visible={controls.visible} />

      {cc.on && !controls.visible && <CaptionLine text={caption} />}

      {fullscreen && (
        <>
          <div className={`absolute top-16 left-16 flex w-1/3 flex-col gap-8 ${controls.fade}`}>
            <span className="text-title text-text-inverse">{title}</span>
            <div className="flex items-center gap-12">
              <span className="shrink-0 text-label text-text-inverse">
                Set {set} of {sets}
              </span>
              <SegmentBar done={set - 1} total={sets} tone="dark" />
            </div>
          </div>
          <div className={`absolute top-16 right-16 w-2/5 ${controls.fade}`}>{actions}</div>
        </>
      )}

      <CentrePlay
        playing={playing}
        onClick={() => {
          onPlayingChange(!playing);
          controls.keep();
        }}
        fade={controls.fade}
      />

      <BottomControls
        elapsed={elapsed}
        fade={controls.fade}
        captions={cc.on}
        onCaptions={() => {
          cc.toggle();
          controls.keep();
        }}
        fullscreen={fullscreen}
        onFullscreen={() => {
          onFullscreenChange(!fullscreen);
          controls.keep();
        }}
      />
    </>
  );

  return (
    <>
      <div className="group/video relative aspect-video w-full overflow-hidden bg-graphite-900">{!fullscreen && video}</div>
      {fullscreen && <Landscape label={`${title} video, full screen`}>{video}</Landscape>}
    </>
  );
}
