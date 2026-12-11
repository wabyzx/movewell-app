import { CircleAlert, Frown, Meh, Smile, X } from "lucide-react";
import { useLocation, useNavigate, useSearchParams } from "react-router";
import { AuroraBackground } from "../../components/AuroraBackground";
import { Icon } from "../../components/Icon";
import { OptionCard } from "../../components/OptionCard";
import { TopographyBackground } from "../../components/TopographyBackground";
import { exerciseHref, findExercise, getSession, SESSIONS } from "../exercises";

/**
 * Messaging test: copy of QuickCheck (the current one stays untouched). "Something feels wrong"
 * opens the chat; "More pain than usual" opens the messaging copy of the pain report.
 *
 * Patient app, P02 Quick check (v2): how it feels today, asked before the first exercise.
 * A "check mode" screen, sibling of the pain report: the aurora sets it apart from home,
 * the top bar names the session and the question sits right under it, in the same place as the
 * pain report's, with the answers following.
 *
 * Opens from "Start session" (session list) and from "Start exercise" (?exercise=<slug>).
 * Fine or sore continues to that exercise with ?checked=1 so it doesn't ask again: from "Start
 * exercise" or "Start session", straight into set 1 (focus mode, the session's first exercise for
 * "Start session") with the video playing. Prototype: it opens on
 * every fresh start; in the real app it's once per session (morning and evening).
 */
export default function QuickCheckMessaging() {
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();
  // From "Start exercise" (?exercise=slug) or "Start session" (?session=id, its first exercise).
  const fromExercise = findExercise(params.get("exercise"))?.ex;
  const session = getSession(params.get("session")) ?? SESSIONS["knee-mobility"];
  // Both go straight into focus mode: set 1 of that exercise (or the session's first), video playing.
  const continueTo = `${exerciseHref((fromExercise ?? session.exercises[0]).slug)}?checked=1&set=1&play=1`;

  function close() {
    // Back to where the patient came from (the session list or the exercise); opened directly, go home.
    if (location.key !== "default") navigate(-1);
    else navigate("/patient/messaging");
  }

  return (
    <main className="relative isolate flex flex-1 flex-col">
      {/* In the desktop phone frame, bleed up under the 44px status bar. */}
      <AuroraBackground className="min-[600px]:-top-44" />
      {/* Trial, as on Daily welcome: the contour landscape over the aurora (no ring here, so no main hill).
          ?bg=aurora shows the aurora alone, to compare. */}
      {params.get("bg") !== "aurora" && <TopographyBackground className="text-deep-green-300 min-[600px]:-top-44" />}

      <div className="relative grid shrink-0 grid-cols-[48px_1fr_48px] items-center px-12 pt-4">
        <button
          type="button"
          onClick={close}
          aria-label="Close"
          className="flex size-48 items-center justify-center rounded-full text-text-primary active:bg-fill-subtle"
        >
          <Icon icon={X} size={24} />
        </button>
        <span className="text-center text-subtitle text-text-primary">Morning session</span>
      </div>

      {/* Same top spacing as the pain report (pt-4), so the question sits in the same place. */}
      <div className="relative flex flex-1 flex-col overflow-y-auto px-16 pt-4 pb-24">
        <div className="flex flex-col gap-32">
          <h1 id="quick-check-question" className="text-center text-headline text-balance text-text-primary">
            Before you start, how does it feel today?
          </h1>

          <div role="group" aria-labelledby="quick-check-question" className="flex flex-col gap-12">
            <OptionCard icon={Smile} tone="success" title="Fine, ready to go" to={continueTo} />
            <OptionCard
              icon={Meh}
              tone="neutral"
              title="A bit sore, like usual"
              supportingText="The kind of soreness Vesela told you to expect"
              to={continueTo}
            />
            <OptionCard
              icon={Frown}
              tone="warning"
              title="More pain than usual"
              supportingText="We'll ask how much, then follow Vesela's rules"
              to="/patient/messaging/pain-report"
            />
            {/* Opens the chat with Vesela, ready to send what feels wrong in one tap. */}
            <OptionCard
              icon={CircleAlert}
              tone="redFlag"
              title="Something feels wrong"
              supportingText="Swelling, a new kind of pain, or anything that worries you"
              to="/patient/messaging/chat?concern=1"
            />
          </div>
        </div>
      </div>
    </main>
  );
}
