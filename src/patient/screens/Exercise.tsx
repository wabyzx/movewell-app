import { ChevronLeft, ChevronRight, TriangleAlert } from "lucide-react";
import { useCallback, useState } from "react";
import { Link, Navigate, useNavigate, useParams, useSearchParams } from "react-router";
import { BulletList } from "../../components/BulletList";
import { Button } from "../../components/Button";
import { ConfirmRepsSheet } from "../../components/ConfirmRepsSheet";
import { ExercisePlayer } from "../../components/ExercisePlayer";
import { Icon } from "../../components/Icon";
import { MessageCard } from "../../components/MessageCard";
import { StatRow } from "../../components/StatRow";
import { TargetCard } from "../../components/TargetCard";
import { EXERCISES } from "../exercises";

/**
 * Patient app, exercise screen: P03 "Exercise learn" and P04 "Doing exercise" in one full screen.
 * Before starting: player (ready), how-to content, "Start exercise".
 * Once started: the button turns into "It hurts" + "Set done"; "Set done" opens the reps sheet (P04b).
 * Progress lives in the URL (?set=2&paused=1&confirm=1), so returning from the pain report
 * lands on the same set.
 */
export default function Exercise() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [muted, setMuted] = useState(false);
  const [tipDismissed, setTipDismissed] = useState(false);

  const index = EXERCISES.findIndex((ex) => ex.slug === slug);
  const ex = EXERCISES[index];

  const set = Number(params.get("set")) || 0; // 0 = not started
  const paused = params.get("paused") === "1";
  const confirming = params.get("confirm") === "1";
  const started = set > 0;

  const update = useCallback(
    (next: { set?: number; paused?: boolean; confirm?: boolean }) => {
      setParams(
        (p) => {
          const q = new URLSearchParams(p);
          const put = (k: string, v: string | null) => (v == null ? q.delete(k) : q.set(k, v));
          if (next.set !== undefined) put("set", next.set ? String(next.set) : null);
          if (next.paused !== undefined) put("paused", next.paused ? "1" : null);
          if (next.confirm !== undefined) put("confirm", next.confirm ? "1" : null);
          return q;
        },
        { replace: true },
      );
    },
    [setParams],
  );
  // Closing the sheet without confirming goes back to the set, playing again.
  const closeSheet = useCallback(() => update({ confirm: false, paused: false }), [update]);

  if (!ex) return <Navigate to="/patient/session-flow/list" replace />;

  const start = () => update({ set: 1, paused: false });
  function itHurts() {
    update({ paused: true });
    navigate("/patient/pain-report");
  }
  function confirmSet() {
    if (set < ex.sets) update({ set: set + 1, paused: false, confirm: false });
    else navigate("/patient/session-flow/in-progress", { replace: true });
  }

  const setLabel = `Set ${set || 1} of ${ex.sets}`;
  const dose =
    ex.sets > 1
      ? `${ex.sets} sets of ${ex.reps} ${ex.unit}, short rest between sets`
      : `${ex.reps} ${ex.unit}, at your own pace`;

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
        setLabel={setLabel}
        state={!started ? "ready" : paused ? "paused" : "playing"}
        muted={muted}
        onStart={start}
        onTogglePause={() => update({ paused: !paused })}
        onToggleMute={() => setMuted((m) => !m)}
      />

      <div className="flex flex-1 flex-col gap-16 overflow-y-auto px-16 pt-16 pb-24">
        {started && <TargetCard value={`Do ${ex.reps} ${ex.unit}`} />}
        {ex.lighter && !tipDismissed && (
          <MessageCard
            title={ex.lighter.title}
            body={ex.lighter.body}
            action="See why"
            detail={ex.lighter.why}
            onDismiss={() => setTipDismissed(true)}
          />
        )}
        <div className="flex flex-col gap-4">
          <h2 className="text-headline text-text-primary">{ex.title}</h2>
          <p className="text-body text-text-secondary">{dose}</p>
        </div>
        <StatRow
          stats={[
            { value: String(ex.sets), label: ex.sets === 1 ? "set" : "sets" },
            { value: String(ex.reps), label: ex.unit },
            { value: ex.hold === "None" ? "Your pace" : ex.hold, label: ex.hold === "None" ? "rest" : "hold" },
          ]}
        />
        <section className="flex flex-col gap-8">
          <h3 className="text-title text-text-primary">Key points</h3>
          <BulletList items={ex.keyPoints} />
        </section>
        <section className="flex flex-col gap-8 rounded-md border border-border-subtle p-16">
          <h3 className="text-title text-text-primary">Common mistakes</h3>
          <BulletList items={ex.mistakes} variant="dash" />
        </section>
      </div>

      <div className="shrink-0 border-t border-border-subtle bg-bg-screen px-16 pt-12 pb-24">
        {!started ? (
          <Button onClick={start} trailing={<Icon icon={ChevronRight} size={18} className="text-text-inverse" />}>
            Start exercise
          </Button>
        ) : (
          <div className="grid grid-cols-2 gap-12">
            <Button
              variant="secondary"
              onClick={itHurts}
              trailing={<Icon icon={TriangleAlert} size={18} />}
            >
              It hurts
            </Button>
            <Button onClick={() => update({ paused: true, confirm: true })}>Set done</Button>
          </div>
        )}
      </div>

      {confirming && started && (
        <ConfirmRepsSheet
          key={set}
          target={ex.reps}
          unit={ex.unit}
          onConfirm={confirmSet}
          onClose={closeSheet}
        />
      )}
    </main>
  );
}
