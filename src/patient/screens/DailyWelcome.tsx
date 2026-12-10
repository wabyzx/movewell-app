import { useNavigate } from "react-router";
import { AuroraBackground } from "../../components/AuroraBackground";
import { Button } from "../../components/Button";
import { MilestoneCard } from "../../components/MilestoneCard";
import { ProgressRing } from "../../components/ProgressRing";

/** Patient app, S1 "daily welcome": the first screen the patient sees. */
export default function DailyWelcome() {
  const navigate = useNavigate();
  return (
    <main className="relative isolate flex flex-1 flex-col">
      {/* Same aurora as Quick check; in the desktop phone frame it bleeds up under the status bar. */}
      <AuroraBackground className="min-[600px]:-top-44" />
      {/* Greeting at the top, the milestone card just above the button, and the week (ring + its
          sentence, one group) centred in the space between. my-auto drops to 0 when it has to scroll. */}
      <div className="relative flex flex-1 flex-col items-center gap-24 overflow-y-auto px-16 pt-24 pb-12">
        <h1 className="w-full text-headline text-text-primary">Good morning, Iva!</h1>
        <div className="my-auto flex w-full flex-col items-center gap-12">
          <ProgressRing percent={60} label="of this week" />
          <p className="w-full max-w-[300px] text-center text-body text-balance text-text-primary">
            <span className="text-body-emphasized">2</span> more sessions and you are done for the
            week!
          </p>
        </div>
        <MilestoneCard
          eyebrow="Your recovery towards your"
          title="1st milestone"
          percent={33}
          working="Walk without crutches"
          frosted
        />
      </div>
      <div className="relative px-16 pb-24 pt-8">
        <Button onClick={() => navigate("/patient/session-flow")}>Check today's plan</Button>
      </div>
    </main>
  );
}
