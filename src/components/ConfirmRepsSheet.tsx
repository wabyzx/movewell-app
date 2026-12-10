import { Minus, Plus } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { Button } from "./Button";
import { Icon } from "./Icon";

/**
 * Confirm reps sheet from Figma "Confirm reps sheet" (P04b): opens over the exercise screen
 * after "Set done", anchored to the bottom with a dimmed backdrop. Place it inside a relative
 * <main>; it covers the screen with absolute positioning (never position: fixed).
 */
export function ConfirmRepsSheet({
  target,
  unit = "reps",
  physio = "Vesela",
  onConfirm,
  onClose,
}: {
  target: number;
  unit?: string;
  physio?: string;
  onConfirm: (done: number) => void;
  onClose: () => void;
}) {
  const [count, setCount] = useState(target);
  const titleId = useId();
  const confirmRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    confirmRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const stepButton =
    "flex size-56 items-center justify-center rounded-full border border-border-strong text-text-primary active:bg-fill-subtle disabled:opacity-40";

  return (
    <div className="absolute inset-0 z-20 flex flex-col justify-end">
      <div aria-hidden="true" onClick={onClose} className="absolute inset-0 bg-text-primary/45" />
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative flex flex-col items-center gap-24 rounded-t-lg bg-surface-card px-24 pt-12 pb-32"
      >
        <span aria-hidden="true" className="h-4 w-40 rounded-full bg-border-subtle" />
        <div className="flex flex-col gap-8 text-center">
          <h2 id={titleId} className="text-title text-text-primary">
            How many of the {target} {unit} did you complete?
          </h2>
          <p className="text-body text-text-secondary">
            If you stopped early, that's fine. This just helps {physio} see how the set went.
          </p>
        </div>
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
        <Button ref={confirmRef} onClick={() => onConfirm(count)}>
          Confirm, {count} of {target}
        </Button>
      </section>
    </div>
  );
}
