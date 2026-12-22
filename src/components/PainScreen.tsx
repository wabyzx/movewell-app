import { X } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "./Button";
import { Icon } from "./Icon";
import { PainOrb } from "./PainOrb";
import { PainSlider } from "./PainSlider";

/**
 * The pain question, Orb variant (pain-scale/pain-orb.html): one screen for every place that asks for pain.
 * Used by the pain report ("It hurts", "More pain than usual") and by step 1 of the check-in after a session,
 * so the scale, its words and its buttons stay the same everywhere. value null = nothing chosen yet.
 */
const BANDS = [
  { name: "No pain", from: 0, to: 0 },
  { name: "Mild", from: 1, to: 3 },
  { name: "Moderate", from: 4, to: 6 },
  { name: "Severe", from: 7, to: 9 },
  { name: "Worst pain", from: 10, to: 10 },
];
const HELP = [
  "I don't feel any pain.",
  "I barely notice it.",
  "I notice it, but it doesn't bother me.",
  "It bothers me a little.",
  "I can ignore it if I keep busy.",
  "It's hard to ignore for more than a few minutes.",
  "It's on my mind most of the time.",
  "It's hard to think about anything else.",
  "It's hard to move or talk.",
  "I can barely move or talk.",
  "The worst pain I can imagine.",
];
function band(v: number) {
  return BANDS.find((b) => v >= b.from && v <= b.to) ?? BANDS[0];
}

export function PainScreen({
  title,
  question,
  progress,
  value,
  onChange,
  onContinue,
  onClose,
  onRedFlag,
}: {
  /** Top bar: what just happened, e.g. "Exercise paused". */
  title?: string;
  question: string;
  /** In the title's place, when the question is one of several steps. */
  progress?: ReactNode;
  value: number | null;
  onChange: (value: number) => void;
  onContinue: () => void;
  onClose: () => void;
  /** "Something feels wrong". */
  onRedFlag: () => void;
}) {
  const valueText =
    value == null ? "Not chosen yet" : `${value} out of 10, ${band(value).name}. ${HELP[value]}`;

  return (
    <main className="flex flex-1 flex-col">
      <div className="grid shrink-0 grid-cols-[48px_1fr_48px] items-center px-12 pt-4">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="flex size-48 items-center justify-center rounded-full text-text-primary active:bg-fill-subtle"
        >
          <Icon icon={X} size={24} />
        </button>
        {progress ?? <span className="text-center text-subtitle text-text-primary">{title}</span>}
      </div>

      <div className="flex flex-1 flex-col gap-12 overflow-x-hidden overflow-y-auto px-16 pt-4">
        <h1 className="relative z-10 text-center text-headline text-balance text-text-primary">{question}</h1>
        <PainOrb value={value} className="min-h-160 flex-1" />
        <div aria-live="polite" className="relative z-10 flex flex-col items-center gap-2 text-center">
          <p className="text-headline text-text-primary">{value == null ? "Not chosen yet" : band(value).name}</p>
          <p className="text-body text-text-secondary tabular-nums">
            {value == null ? "Move the slider to choose" : `${value} out of 10`}
          </p>
        </div>
        <div className="relative z-10 pt-8 pb-4">
          <PainSlider value={value} onChange={onChange} valueText={valueText} />
        </div>
      </div>

      <div className="flex shrink-0 flex-col gap-4 px-16 pt-8 pb-16">
        <Button
          aria-disabled={value == null}
          onClick={() => value != null && onContinue()}
          className="aria-disabled:opacity-40"
        >
          Continue
        </Button>
        <Button variant="redFlag" onClick={onRedFlag}>
          Something feels wrong
        </Button>
      </div>
    </main>
  );
}
