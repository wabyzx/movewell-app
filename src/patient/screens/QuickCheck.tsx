import { CircleAlert, Frown, Meh, Smile, X } from "lucide-react";
import { Link } from "react-router";
import { AuroraBackground } from "../../components/AuroraBackground";
import { Icon } from "../../components/Icon";
import { OptionCard } from "../../components/OptionCard";
import { EXERCISES, exerciseHref } from "../exercises";

/**
 * Patient app, P02 Quick check (v2): how it feels today, asked before the first exercise.
 * A "check mode" screen, sibling of the pain report: the aurora sets it apart from home,
 * the top bar names the session, the question is centred and the answers sit low, in thumb reach.
 */
export default function QuickCheck() {
  const firstExercise = exerciseHref(EXERCISES[0].slug);

  return (
    <main className="relative isolate flex flex-1 flex-col">
      {/* In the desktop phone frame, bleed up under the 44px status bar. */}
      <AuroraBackground className="min-[600px]:-top-44" />

      <div className="relative grid shrink-0 grid-cols-[48px_1fr_48px] items-center px-12 pt-4">
        <Link
          to="/patient/session-flow"
          aria-label="Close"
          className="flex size-48 items-center justify-center rounded-full text-text-primary active:bg-fill-subtle"
        >
          <Icon icon={X} size={24} />
        </Link>
        <span className="text-center text-subtitle text-text-primary">Morning session</span>
      </div>

      <div className="relative flex flex-1 flex-col gap-40 overflow-y-auto px-16 pt-24 pb-16">
        <div className="flex flex-col gap-8 text-center">
          <h1 id="quick-check-question" className="text-title-large text-balance text-text-primary">
            Before you start, how does it feel today?
          </h1>
          <p className="text-body text-text-secondary">Compared with a normal day. One tap is enough.</p>
        </div>

        <div className="mt-auto flex flex-col gap-24">
          <div role="group" aria-labelledby="quick-check-question" className="flex flex-col gap-12">
            <OptionCard icon={Smile} tone="success" title="Fine, ready to go" to={firstExercise} />
            <OptionCard
              icon={Meh}
              tone="neutral"
              title="A bit sore, like usual"
              supportingText="The kind of soreness Vesela told you to expect"
              to={firstExercise}
            />
            <OptionCard
              icon={Frown}
              tone="warning"
              title="More pain than usual"
              supportingText="We'll ask how much, then follow Vesela's rules"
              to="/patient/pain-report"
            />
          </div>

          {/* Set apart from the everyday answers, like the pain report's "something else feels wrong":
              a lighter frosted panel, no shadow. P07 isn't built yet, so it has no action. */}
          <button
            type="button"
            className="flex min-h-48 w-full flex-col items-center gap-4 rounded-md bg-surface-card/40 p-16 text-center transition duration-150 ease-out-expo active:scale-98 active:bg-surface-card/75 motion-reduce:transition-none motion-reduce:active:scale-100"
          >
            {/* The screen's only red: a red-flag mark. The text stays text-primary. */}
            <span className="flex items-center gap-8 text-body-emphasized text-text-primary">
              <Icon icon={CircleAlert} size={24} className="text-feedback-error" />
              Something feels wrong
            </span>
            <span className="text-body text-pretty text-text-secondary">
              Swelling, a new kind of pain, or anything that worries you
            </span>
          </button>

          <p className="text-center text-body text-pretty text-text-secondary">
            This takes a second and helps Vesela see how you are between visits.
          </p>
        </div>
      </div>
    </main>
  );
}
