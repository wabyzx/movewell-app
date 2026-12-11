import { Check, Minus, Plus } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { Button } from "./Button";
import { Icon } from "./Icon";
import { SegmentBar } from "./SegmentBar";

/**
 * Confirm reps sheet from Figma "Confirm reps sheet" (P04b): opens over the exercise screen
 * after "Set done", anchored to the bottom with a dimmed backdrop. Place it inside a relative
 * <main>; it covers the screen with absolute positioning (never position: fixed).
 *
 * Two steps in one sheet: count the reps, then "Set N done" (big check and the set segments) with
 * the next step as the one button: "Start set N+1", or after the last set `finishLabel` (the next
 * exercise, or finishing the session). The done step is the rest between sets, so nothing starts
 * until that tap, and a stray tap on the backdrop or Escape doesn't dismiss it.
 */
export function ConfirmRepsSheet({
  target,
  unit = "reps",
  set,
  sets,
  title,
  finishLabel,
  onConfirm,
  onContinue,
  onClose,
}: {
  target: number;
  unit?: string;
  /** The set just finished, 1-based. */
  set: number;
  sets: number;
  /** Exercise name, for the last set: "Heel slides done". */
  title: string;
  /** Reps confirmed (recorded for the physio). */
  onConfirm?: (done: number) => void;
  /** Button after the last set, e.g. "Next exercise" or "Finish session". */
  finishLabel: string;
  /** From the done step: start the next set, or move on after the last one. */
  onContinue: () => void;
  onClose: () => void;
}) {
  const [count, setCount] = useState(target);
  const [step, setStep] = useState<"count" | "done">("count");
  const titleId = useId();
  const actionRef = useRef<HTMLButtonElement>(null);
  const last = set >= sets;

  useEffect(() => {
    actionRef.current?.focus();
    if (step === "done") return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, step]);

  const stepButton =
    "flex size-56 items-center justify-center rounded-full border border-border-strong text-text-primary active:bg-fill-subtle disabled:opacity-40";

  return (
    <div className="absolute inset-0 z-20 flex flex-col justify-end">
      <div
        aria-hidden="true"
        onClick={step === "count" ? onClose : undefined}
        className="absolute inset-0 bg-overlay-scrim/50"
      />
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative flex flex-col items-center gap-24 rounded-t-lg bg-surface-card px-24 pt-12 pb-32"
      >
        <span aria-hidden="true" className="h-4 w-40 rounded-full bg-border-subtle" />
        {step === "done" ? (
          <>
            <div className="flex flex-col items-center gap-12 text-center">
              <span className="flex size-72 items-center justify-center rounded-full border-2 border-feedback-success text-feedback-success">
                <Icon icon={Check} size={32} />
              </span>
              <h2 id={titleId} className="text-title text-text-primary">
                {last ? `${title} done` : `Set ${set} done`}
              </h2>
            </div>
            <SegmentBar done={set} total={sets} tone="dark" className="w-full" />
            <Button ref={actionRef} onClick={onContinue}>
              {last ? finishLabel : `Start set ${set + 1}`}
            </Button>
          </>
        ) : (
          <>
            <h2 id={titleId} className="text-center text-title text-text-primary">
              How many {unit} did you complete?
            </h2>
            <div className="flex items-center gap-24">
              <button
                type="button"
                onClick={() => setCount((c) => Math.max(0, c - 1))}
                disabled={count <= 0}
                aria-label={`One less, ${count} now`}
                className={stepButton}
              >
                <Icon icon={Minus} />
              </button>
              <span aria-live="polite" className="w-40 text-center text-title-large text-text-primary tabular-nums">
                {count}
              </span>
              <button
                type="button"
                onClick={() => setCount((c) => Math.min(target, c + 1))}
                disabled={count >= target}
                aria-label={`One more, ${count} now`}
                className={stepButton}
              >
                <Icon icon={Plus} />
              </button>
            </div>
            <Button
              ref={actionRef}
              onClick={() => {
                onConfirm?.(count);
                setStep("done");
              }}
            >
              Confirm
            </Button>
          </>
        )}
      </section>
    </div>
  );
}
