import { Phone } from "lucide-react";
import { useEffect, useId, useRef } from "react";
import { Button } from "./Button";
import { Icon } from "./Icon";

/**
 * Emergency sheet: opens when the patient taps a red-flag symptom in "Something feels wrong".
 * One job: get them to call 112. The physio has already been told by the time it opens, so the
 * sheet says so and doesn't ask for anything else.
 *
 * Prototype: "Call 112" is a plain button that only shows its pressed state; it never dials or opens
 * the dialer. In the real app it would be a tel: link, which opens the dialer and never calls on its own.
 *
 * This is the one place in the patient app where red is a fill: it is a red flag (see CLAUDE.md,
 * colour meaning).
 *
 * Place it inside a relative <main>; it covers the screen with absolute positioning.
 */
export function EmergencySheet({ reason, onClose }: { reason: string; onClose: () => void }) {
  const titleId = useId();
  const callRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    callRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="absolute inset-0 z-30 flex flex-col justify-end">
      <div aria-hidden="true" onClick={onClose} className="absolute inset-0 bg-overlay-scrim/50" />
      <section
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative flex flex-col items-center gap-24 rounded-t-lg bg-surface-card px-24 pt-12 pb-32"
      >
        <span aria-hidden="true" className="h-4 w-40 rounded-full bg-border-subtle" />
        <div className="flex flex-col items-center gap-12 text-center">
          <span className="flex size-72 items-center justify-center rounded-full bg-feedback-error-bg text-feedback-error">
            <Icon icon={Phone} size={32} />
          </span>
          <h2 id={titleId} className="text-headline text-text-primary">
            Call 112 now
          </h2>
          <p className="text-body text-pretty text-text-secondary">
            {reason} Vesela has also been told.
          </p>
        </div>
        <div className="flex w-full flex-col gap-4">
          <button
            ref={callRef}
            type="button"
            className="inline-flex h-56 w-full items-center justify-center gap-8 rounded-full bg-feedback-error px-24 text-body-emphasized text-text-inverse active:bg-feedback-error-text"
          >
            <Icon icon={Phone} />
            Call 112
          </button>
          <Button variant="text" onClick={onClose}>
            Close
          </Button>
        </div>
      </section>
    </div>
  );
}
