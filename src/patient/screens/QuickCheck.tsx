import { X } from "lucide-react";
import { Link } from "react-router";
import { AuroraBackground } from "../../components/AuroraBackground";
import { Icon } from "../../components/Icon";
import { OptionCard } from "../../components/OptionCard";
import { EXERCISES, exerciseHref } from "../exercises";

/** Patient app, P02 Quick check (v2): how it feels today, asked before the first exercise. */
export default function QuickCheck() {
  const firstExercise = exerciseHref(EXERCISES[0].slug);

  return (
    <main className="relative isolate flex flex-1 flex-col">
      {/* In the desktop phone frame, bleed up under the 44px status bar. */}
      <AuroraBackground showRadialGradient={false} className="min-[600px]:-top-44" />

      <div className="relative flex flex-1 flex-col overflow-y-auto">
        <div className="flex items-center justify-between px-16 py-8">
          <Link
            to="/patient/session-flow"
            aria-label="Close"
            className="flex size-48 items-center justify-center rounded-full active:bg-fill-subtle"
          >
            <Icon icon={X} size={24} className="text-text-primary" />
          </Link>
          <Link
            to={firstExercise}
            className="flex min-h-48 items-center px-8 text-body-emphasized text-text-secondary active:text-text-primary"
          >
            Skip
          </Link>
        </div>

        <div className="flex flex-col gap-16 px-16 py-24">
          <div className="flex flex-col gap-8">
            <h1 className="text-headline text-text-primary">Before you start, how does it feel today?</h1>
            <p className="text-body text-text-secondary">Compared with a normal day. One tap is enough.</p>
          </div>

          <div className="flex flex-col gap-12">
            <OptionCard title="Fine, ready to go" to={firstExercise} />
            <OptionCard
              title="A bit sore, like usual"
              supportingText="The kind of soreness Vesela told you to expect"
              to={firstExercise}
            />
            <OptionCard
              title="More pain than usual"
              supportingText="We'll ask how much, then follow Vesela's rules"
              to="/patient/pain-report"
            />
            {/* P07 "Something feels wrong" isn't built yet. */}
            <OptionCard
              title="Something feels wrong"
              supportingText="Swelling, a new kind of pain, or anything that worries you"
            />
          </div>

          <p className="text-body-small text-text-secondary">
            This takes a second and helps Vesela see how you are between visits.
          </p>
        </div>
      </div>
    </main>
  );
}
