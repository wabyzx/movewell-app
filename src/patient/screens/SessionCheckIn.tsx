import { ChevronLeft, Feather, ThumbsUp, Weight } from "lucide-react";
import { useState } from "react";
import { Navigate, useLocation, useNavigate, useParams, useSearchParams } from "react-router";
import { AuroraBackground } from "../../components/AuroraBackground";
import { Button } from "../../components/Button";
import { Icon } from "../../components/Icon";
import { OptionCard } from "../../components/OptionCard";
import { PainScreen } from "../../components/PainScreen";
import { SegmentBar } from "../../components/SegmentBar";
import { TopographyBackground } from "../../components/TopographyBackground";
import { getSession } from "../exercises";

/**
 * Patient app, check-in after a session (P08 and P09), two steps:
 * 1. Pain: the same pain screen as "It hurts", with nothing chosen yet.
 * 2. Effort (?step=2): how hard it was, three answers, and an optional note for the physio.
 *
 * Opens from "Finish session" (after the last exercise) and "Complete session" (the session's menu).
 * The session is already done by then: closing step 1 skips the check-in, and both ways end on Today
 * with the session done. Going back from step 2 keeps the pain answer.
 *
 * The three efforts look alike on purpose (no green, no amber), so none reads as the right answer.
 * Prototype: nothing is stored. Pain above the physio's limit should lead to "Stop for today" (P06),
 * not built yet.
 */
const EFFORTS = [
  { id: "easy", icon: Feather, title: "Easy", supportingText: "I could have done more" },
  { id: "right", icon: ThumbsUp, title: "About right", supportingText: "Challenging, but I kept good form" },
  { id: "hard", icon: Weight, title: "Too hard", supportingText: "I struggled to finish or keep good form" },
] as const;
type Effort = (typeof EFFORTS)[number]["id"];

/** Where she is, in the top bar's title place: just the bar, the words are for screen readers. */
function Steps({ step }: { step: 1 | 2 }) {
  return (
    <div role="img" aria-label={`Step ${step} of 2`} className="flex">
      <SegmentBar done={step} total={2} />
    </div>
  );
}

export default function SessionCheckIn() {
  const navigate = useNavigate();
  const location = useLocation();
  const [params, setParams] = useSearchParams();
  const session = getSession(useParams().sessionId);
  const [pain, setPain] = useState<number | null>(null);
  const [effort, setEffort] = useState<Effort | null>(null);
  const [note, setNote] = useState("");

  if (!session) return <Navigate to="/patient/session-flow" replace />;
  const finish = () => navigate(`/patient/session-flow?done=${session.id}`, { replace: true });

  if (params.get("step") !== "2") {
    return (
      <PainScreen
        question="How much pain do you feel now?"
        progress={<Steps step={1} />}
        value={pain}
        onChange={setPain}
        onContinue={() => setParams({ step: "2" })}
        onClose={finish}
        onRedFlag={() => navigate("/patient/messaging/chat?concern=1")}
      />
    );
  }

  function back() {
    if (location.key !== "default") navigate(-1);
    else setParams({}, { replace: true });
  }

  return (
    <main className="relative isolate flex flex-1 flex-col">
      {/* The same background as Quick check, the other half of the check-in. */}
      <AuroraBackground className="min-[600px]:-top-44" />
      <TopographyBackground className="text-deep-green-300 min-[600px]:-top-44" />

      <div className="relative grid shrink-0 grid-cols-[48px_1fr_48px] items-center px-12 pt-4">
        <button
          type="button"
          onClick={back}
          aria-label="Back to step 1"
          className="flex size-48 items-center justify-center rounded-full text-text-primary active:bg-fill-subtle"
        >
          <Icon icon={ChevronLeft} size={24} />
        </button>
        <Steps step={2} />
      </div>

      <div className="relative flex flex-1 flex-col gap-32 overflow-y-auto px-16 pt-4 pb-24">
        <h1 id="effort-question" className="text-center text-headline text-balance text-text-primary">
          How hard was it?
        </h1>
        <div role="group" aria-labelledby="effort-question" className="flex flex-col gap-12">
          {EFFORTS.map(({ id, ...option }) => (
            <OptionCard key={id} {...option} selected={effort === id} onClick={() => setEffort(id)} />
          ))}
        </div>
        <label className="flex flex-col gap-8 text-body-emphasized text-text-primary">
          Add a note for Vesela (optional)
          <textarea
            rows={3}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Write to Vesela"
            className="w-full resize-none rounded-md border border-border-subtle bg-surface-card p-16 text-body text-text-primary placeholder:text-text-secondary"
          />
        </label>
      </div>

      <div className="relative flex shrink-0 flex-col px-16 pt-8 pb-16">
        <Button
          aria-disabled={effort === null}
          onClick={() => effort !== null && finish()}
          className="aria-disabled:opacity-40"
        >
          Save
        </Button>
      </div>
    </main>
  );
}
