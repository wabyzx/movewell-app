import { ChevronRight } from "lucide-react";
import { useNavigate } from "react-router";
import { Button } from "../../components/Button";
import { Icon } from "../../components/Icon";
import { MilestoneCard } from "../../components/MilestoneCard";
import { ProgressRing } from "../../components/ProgressRing";

/** Patient app, S1 "daily welcome": the first screen the patient sees. */
export default function DailyWelcome() {
  const navigate = useNavigate();
  return (
    <main className="flex flex-1 flex-col">
      <div className="flex flex-1 flex-col items-center gap-16 overflow-y-auto px-16 pt-24 pb-16">
        <h1 className="w-full text-headline text-text-primary">Good morning, Iva!</h1>
        <ProgressRing percent={60} label="of this week" />
        <p className="w-full max-w-[300px] text-center text-body text-text-primary">
          <span className="text-body-emphasized">2</span> more sessions and you are done for the
          week!
        </p>
        <MilestoneCard
          eyebrow="Your recovery towards your"
          title="1st milestone"
          percent={33}
          working="Walk without crutches"
        />
      </div>
      <div className="px-16 pb-24 pt-8">
        <Button
          onClick={() => navigate("/patient/session-flow")}
          trailing={<Icon icon={ChevronRight} size={18} className="text-text-inverse" />}>
          Check today's plan
        </Button>
      </div>
    </main>
  );
}
