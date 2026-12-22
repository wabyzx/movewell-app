import { X } from "lucide-react";
import { useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router";
import { Button } from "../../components/Button";
import { Icon } from "../../components/Icon";
import { PainOrb } from "../../components/PainOrb";
import { PainSlider } from "../../components/PainSlider";

/**
 * Patient app, P05 "It hurts": pain report, Orb variant (pain-scale/pain-orb.html).
 * Opens from the exercise player's "It hurts" button (not built yet; linked from the home page for now).
 * Starts with no level chosen, so the patient isn't anchored on a number.
 * From the quick check's "More pain than usual" (?from=check) it opens at 5, the middle of the scale: she
 * already said it hurts more, so she only moves it up or down. No exercise is paused then.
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

export default function PainReport() {
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();
  const fromCheck = params.get("from") === "check";
  const [value, setValue] = useState<number | null>(fromCheck ? 5 : null);

  function close() {
    // Back to where the patient came from; opened directly, go to the session.
    if (location.key !== "default") navigate(-1);
    else navigate("/patient/session-flow");
  }
  function onChange(v: number) {
    setValue(v);
  }
  // Nothing to send the report to yet: for the prototype, Continue goes back to the home page.
  function onContinue() {
    if (value == null) return;
    navigate("/patient/session-flow");
  }

  const valueText =
    value == null ? "Not chosen yet" : `${value} out of 10, ${band(value).name}. ${HELP[value]}`;

  return (
    <main className="flex flex-1 flex-col">
      <div className="grid shrink-0 grid-cols-[48px_1fr_48px] items-center px-12 pt-4">
        <button
          type="button"
          onClick={close}
          aria-label="Close"
          className="flex size-48 items-center justify-center rounded-full text-text-primary active:bg-fill-subtle"
        >
          <Icon icon={X} size={24} />
        </button>
        <span className="text-center text-subtitle text-text-primary">{fromCheck ? "Morning session" : "Exercise paused"}</span>
      </div>

      <div className="flex flex-1 flex-col gap-12 overflow-x-hidden overflow-y-auto px-16 pt-4">
        <h1 className="relative z-10 text-center text-headline text-balance text-text-primary">
          How much does it hurt right now?
        </h1>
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
        <Button aria-disabled={value == null} onClick={onContinue} className="aria-disabled:opacity-40">
          Continue
        </Button>
        {/* Opens the chat with Vesela, ready to send what feels wrong in one tap. */}
        <Button variant="redFlag" onClick={() => navigate("/patient/messaging/chat?concern=1")}>
          Something feels wrong
        </Button>
      </div>
    </main>
  );
}
