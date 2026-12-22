import { ChevronLeft, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Link, Navigate, useNavigate, useParams, useSearchParams } from "react-router";
import { Button } from "../../components/Button";
import { ConfirmRepsSheet } from "../../components/ConfirmRepsSheet";
import { DemoPlayer, GuidePlayer } from "../../components/ExercisePlayer";
import { FloatingActions } from "../../components/FloatingActions";
import { Icon } from "../../components/Icon";
import { MessageCard } from "../../components/MessageCard";
import { SegmentBar } from "../../components/SegmentBar";
import { StatRow } from "../../components/StatRow";
import { TipList } from "../../components/TipList";
import { checkInHref, exerciseHref, findExercise, sessionHref } from "../exercises";

/**
 * Patient app, exercise screen: P03 "Exercise learn" and P04 "Doing exercise", two modes of one screen.
 *
 * Learn (no set yet): light screen, top bar with back and the exercise name (not "Exercise 1 of 4":
 * exercises can be done in any order). The demo is framed and scrolls with the content like any
 * card (never sticky, no shrink). It plays once and ends on "Watch again". Bottom: "Start exercise".
 *
 * Doing (?set=1..n): the screen turns dark (data-theme="dark", the whole phone follows). Same top bar
 * (scrolls away with the content instead of staying pinned),
 * with ✕ (stop the set, back to learn) instead of back. The full-width guide video loops; tap for
 * the controls over a dimmed video (Play / Pause, time, CC, Full screen). Full screen is landscape,
 * with the name, set and actions (It hurts, Set done) shown on a tap like the other controls.
 * Under the video: set progress, the sets / reps / hold card (as in learn), Key points, Common mistakes. Under it the set
 * progress, Key points and Common mistakes. Bottom: "It hurts" (1/3) and "Set done" (2/3), which opens
 * the confirm reps sheet (P04b): count the reps, then "Set N done" with "Start set N+1". After the last
 * set it goes straight to the next exercise ("Next exercise"), in focus mode, set 1 playing, or after the
 * last one "Finish session", which opens the check-in (SessionCheckIn).
 *
 * The set lives in the URL (?set=2&confirm=1), so returning from the pain report lands on the same set.
 * Quick check (P02) comes before the first set. ?checked=1 means it has been answered (Quick check adds
 * it), so "Start exercise" starts straight away; without it, "Start exercise" opens Quick check first.
 * Prototype: that is every fresh start. In the real app the check is once per session (morning and
 * evening), so a second exercise in the same session would start directly.
 */
// Every exercise gets a fresh screen: moving on to the next one (after its last set) starts it clean,
// at the top, playing (?play=1), with nothing carried over from the previous exercise.
export default function Exercise() {
  const { slug } = useParams();
  return <ExerciseScreen key={slug} slug={slug} />;
}

function ExerciseScreen({ slug }: { slug?: string }) {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  // ?play=1: arriving from Quick check after "Start exercise", so the guide starts playing.
  const [playing, setPlaying] = useState(() => params.get("play") === "1");
  const [tipDismissed, setTipDismissed] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const found = findExercise(slug);

  const set = Number(params.get("set")) || 0; // 0 = not started (learn mode)
  const confirming = params.get("confirm") === "1";
  // ?done=1: opened from a finished session, so look only: no "Start exercise", no sets.
  const sessionDone = params.get("done") === "1";
  // ?preview=1: opened from a step on Progress. Also look only, and back goes to that step.
  const preview = params.get("preview") === "1";
  const lookOnly = sessionDone || preview;
  const started = set > 0 && !lookOnly;
  const checked = params.get("checked") === "1";

  const update = useCallback(
    (next: { set?: number; confirm?: boolean }) => {
      setParams(
        (p) => {
          const q = new URLSearchParams(p);
          if (next.set !== undefined) (next.set ? q.set("set", String(next.set)) : q.delete("set"));
          if (next.confirm !== undefined) (next.confirm ? q.set("confirm", "1") : q.delete("confirm"));
          return q;
        },
        { replace: true },
      );
    },
    [setParams],
  );
  const closeSheet = useCallback(() => update({ confirm: false }), [update]);

  // Drop the one-off ?play=1 so coming back to this set later doesn't autoplay again.
  useEffect(() => {
    if (params.get("play") !== "1") return;
    setParams(
      (p) => {
        const q = new URLSearchParams(p);
        q.delete("play");
        return q;
      },
      { replace: true },
    );
  }, [params, setParams]);

  // Switching between learn and doing starts the new mode at the top.
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [started]);

  if (!found) return <Navigate to={sessionHref("knee-mobility")} replace />;
  const { session, index, ex } = found;

  // From the demo's full screen the focus video opens in full screen too: the player swaps in place,
  // the phone stays landscape. (Before the Quick check is answered it goes there first, as usual.)
  function start({ inFullscreen = false } = {}) {
    if (!checked) {
      navigate(`/patient/session-flow/quick-check?exercise=${ex.slug}`);
      return;
    }
    update({ set: 1 });
    setPlaying(true);
    setFullscreen(inFullscreen);
  }
  function close() {
    // Leave the set, back to the learn view of the same exercise.
    setPlaying(false);
    setFullscreen(false);
    update({ set: 0, confirm: false });
  }
  function itHurts() {
    setPlaying(false);
    setFullscreen(false);
    navigate("/patient/pain-report");
  }
  function setDone() {
    setPlaying(false);
    setFullscreen(false);
    update({ confirm: true });
  }
  // After the last set the session carries on: the next exercise in focus mode, set 1 playing (Quick check
  // already answered; ✕ still opens its learn view), or, after the session's last exercise, the check-in.
  const nextEx = session.exercises[index + 1];
  const finishLabel = nextEx ? "Next exercise" : "Finish session";

  // From the sheet's "Set N done" step: "Start set N+1", or move on after the last set.
  function nextSet() {
    if (set < ex.sets) {
      update({ set: set + 1, confirm: false });
      setPlaying(true);
      return;
    }
    setPlaying(false);
    // The next exercise opens in focus mode, set 1, video playing (no learn screen in between).
    navigate(
      nextEx ? `${exerciseHref(nextEx.slug)}?checked=1&set=1&play=1` : checkInHref(session.id),
      { replace: true },
    );
  }

  const third = ex.hold === "None" ? { value: "Your pace", label: "rest" } : { value: ex.hold, label: "hold" };
  // Sets, reps and hold: the same card in learn and focus mode.
  const stats = [
    { value: String(ex.sets), label: ex.sets === 1 ? "set" : "sets" },
    { value: String(ex.reps), label: ex.unit },
    third,
  ];

  // Doing-mode actions: along the bottom, and top right of the full-screen video (on a tap).
  const doingActions = (
    <div className="grid grid-cols-[1fr_2fr] gap-12">
      <Button variant="pain" onClick={itHurts}>
        It hurts
      </Button>
      <Button onClick={setDone}>Set done</Button>
    </div>
  );

  // Same top bar in both modes, so the name stays put. Learn: pinned, back to the session.
  // Doing: ✕ stops the set (back to learn), and the bar scrolls away with the content.
  const topBar = (
    // Divider only in learn mode: in focus the bar sits right on the video, a line there just cuts across it.
    <div
      className={`grid shrink-0 grid-cols-[48px_1fr_48px] items-center px-8 py-4 ${started ? "" : "border-b border-border-divider"}`}
    >
      {started ? (
        <button
          type="button"
          onClick={close}
          aria-label="Stop this set"
          className="flex size-48 items-center justify-center rounded-full text-text-primary active:bg-fill-subtle"
        >
          <Icon icon={X} />
        </button>
      ) : preview ? (
        <button
          type="button"
          onClick={() => navigate(-1)}
          aria-label="Back to the step"
          className="flex size-48 items-center justify-center rounded-full text-text-primary active:bg-fill-subtle"
        >
          <Icon icon={ChevronLeft} />
        </button>
      ) : (
        <Link
          to={sessionDone ? `${sessionHref(session.id)}?done=1` : sessionHref(session.id)}
          aria-label="Back to the session"
          className="flex size-48 items-center justify-center rounded-full text-text-primary active:bg-fill-subtle"
        >
          <Icon icon={ChevronLeft} />
        </Link>
      )}
      <h1 className="text-center text-title text-text-primary">{ex.title}</h1>
    </div>
  );

  return (
    <main
      data-theme={started ? "dark" : undefined}
      className="relative flex flex-1 flex-col bg-bg-screen transition-colors duration-500"
    >
      {!started && topBar}

      <div
        ref={scrollRef}
        className={`flex flex-1 flex-col gap-16 overflow-y-auto ${lookOnly ? "pb-24" : "pb-(--floating-actions-height)"}`}
      >
        {started ? (
          <>
            {/* Focus: the top bar scrolls away with the content (not pinned), so reading the tips gets the room. */}
            <div>
              {topBar}
              <GuidePlayer
                image={ex.image}
                imagePosition={ex.imagePosition}
                title={ex.title}
                caption={ex.keyPoints[0]}
                playing={playing}
                onPlayingChange={setPlaying}
                set={set}
                sets={ex.sets}
                fullscreen={fullscreen}
                onFullscreenChange={setFullscreen}
                actions={doingActions}
              />
            </div>
            <div className="flex flex-col gap-16 px-16">
              <div className="flex items-center gap-12">
                <span className="text-label text-text-primary">
                  Set {set} of {ex.sets}
                </span>
                <SegmentBar done={set - 1} total={ex.sets} tone="dark" />
              </div>
              <StatRow stats={stats} />
              <TipList title="Key points" items={ex.keyPoints} tone="do" />
              <TipList title="Common mistakes" items={ex.mistakes} tone="avoid" />
            </div>
          </>
        ) : (
          <>
            <div className="px-16 pt-16">
              <DemoPlayer
                key={ex.slug}
                image={ex.image}
                imagePosition={ex.imagePosition}
                title={ex.title}
                caption={ex.keyPoints[0]}
                actions={
                  lookOnly ? undefined : <Button onClick={() => start({ inFullscreen: true })}>Start exercise</Button>
                }
              />
            </div>
            <div className="flex flex-col gap-16 px-16">
              {ex.lighter && !tipDismissed && !preview && (
                <MessageCard
                  tone="info"
                  title={ex.lighter.title}
                  body={ex.lighter.body}
                  action="See why"
                  detail={ex.lighter.why}
                  onDismiss={() => setTipDismissed(true)}
                />
              )}
              <StatRow stats={stats} />
              <TipList title="Key points" items={ex.keyPoints} tone="do" />
              <TipList title="Common mistakes" items={ex.mistakes} tone="avoid" />
            </div>
          </>
        )}
      </div>

      {!lookOnly && (
        <FloatingActions>{started ? doingActions : <Button onClick={() => start()}>Start exercise</Button>}</FloatingActions>
      )}

      {confirming && started && (
        <ConfirmRepsSheet
          key={set}
          target={ex.reps}
          unit={ex.unit}
          set={set}
          sets={ex.sets}
          title={ex.title}
          finishLabel={finishLabel}
          onContinue={nextSet}
          onClose={closeSheet}
        />
      )}
    </main>
  );
}
