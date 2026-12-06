import { ChevronLeft } from "lucide-react";
import { useCallback, useState } from "react";
import { Link, Navigate, useNavigate, useParams, useSearchParams } from "react-router";
import { Button } from "../../components/Button";
import { ConfirmRepsSheet } from "../../components/ConfirmRepsSheet";
import { ExercisePlayer } from "../../components/ExercisePlayer";
import { Icon } from "../../components/Icon";
import { MessageCard } from "../../components/MessageCard";
import { SegmentBar } from "../../components/SegmentBar";
import { StatRow } from "../../components/StatRow";
import { TipList } from "../../components/TipList";
import { EXERCISES } from "../exercises";

/**
 * Patient app, exercise screen: P03 "Exercise learn" and P04 "Doing exercise" in one full screen.
 * The screen stays the same throughout: playing the video only shows its own controls,
 * and "Start exercise" only turns into the set progress + "It hurts" / "Set done" (which opens the reps sheet, P04b).
 * The set lives in the URL (?set=2&confirm=1), so returning from the pain report lands on the same set.
 */
export default function Exercise() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [playing, setPlaying] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [tipDismissed, setTipDismissed] = useState(false);

  const index = EXERCISES.findIndex((ex) => ex.slug === slug);
  const ex = EXERCISES[index];

  const set = Number(params.get("set")) || 0; // 0 = not started
  const confirming = params.get("confirm") === "1";
  const started = set > 0;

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

  if (!ex) return <Navigate to="/patient/session-flow/list" replace />;

  function start() {
    update({ set: 1 });
    setPlaying(true);
  }
  function itHurts() {
    setPlaying(false);
    navigate("/patient/pain-report");
  }
  function setDone() {
    setPlaying(false);
    setFullscreen(false);
    update({ confirm: true });
  }
  function confirmSet() {
    if (set < ex.sets) update({ set: set + 1, confirm: false });
    else navigate("/patient/session-flow/in-progress", { replace: true });
  }

  // The bottom actions; also shown along the bottom of the full-screen video.
  function actions(dark = false) {
    if (!started) return <Button onClick={start}>Start exercise</Button>;
    return (
      <div className="flex flex-col gap-12">
        <div className="flex items-center gap-12">
          <span className={`text-label ${dark ? "text-text-inverse" : "text-text-primary"}`}>
            Set {set} of {ex.sets}
          </span>
          <SegmentBar done={set - 1} total={ex.sets} tone={dark ? "dark" : "light"} />
        </div>
        <div className="grid grid-cols-[1fr_2fr] gap-12">
          <Button variant="pain" onClick={itHurts}>
            It hurts
          </Button>
          <Button onClick={setDone}>Set done</Button>
        </div>
      </div>
    );
  }

  const third = ex.hold === "None" ? { value: "Your pace", label: "rest" } : { value: ex.hold, label: "hold" };

  return (
    <main className="relative flex flex-1 flex-col">
      <div className="grid shrink-0 grid-cols-[48px_1fr_48px] items-center border-b border-border-divider px-8 py-4">
        <Link
          to="/patient/session-flow/list"
          aria-label="Back to the session"
          className="flex size-48 items-center justify-center rounded-full text-text-primary active:bg-fill-subtle"
        >
          <Icon icon={ChevronLeft} />
        </Link>
        <h1 className="text-center text-title text-text-primary">
          Exercise {index + 1} of {EXERCISES.length}
        </h1>
      </div>

      <ExercisePlayer
        image={ex.image}
        imagePosition={ex.imagePosition}
        title={ex.title}
        playing={playing}
        fullscreen={fullscreen}
        onPlayingChange={setPlaying}
        onFullscreenChange={setFullscreen}
        footer={actions(true)}
      />

      <div className="flex flex-1 flex-col gap-16 overflow-y-auto px-16 pt-16 pb-24">
        {ex.lighter && !tipDismissed && (
          <MessageCard
            tone="info"
            title={ex.lighter.title}
            body={ex.lighter.body}
            action="See why"
            detail={ex.lighter.why}
            onDismiss={() => setTipDismissed(true)}
          />
        )}
        <h2 className="text-headline text-text-primary">{ex.title}</h2>
        <StatRow
          stats={[
            { value: String(ex.sets), label: ex.sets === 1 ? "set" : "sets" },
            { value: String(ex.reps), label: ex.unit },
            third,
          ]}
        />
        <TipList title="Key points" items={ex.keyPoints} tone="do" />
        <TipList title="Common mistakes" items={ex.mistakes} tone="avoid" />
      </div>

      <div className="shrink-0 border-t border-border-subtle bg-bg-screen px-16 pt-12 pb-24">{actions()}</div>

      {confirming && started && (
        <ConfirmRepsSheet key={set} target={ex.reps} unit={ex.unit} onConfirm={confirmSet} onClose={closeSheet} />
      )}
    </main>
  );
}
