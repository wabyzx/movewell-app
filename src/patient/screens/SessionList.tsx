import { ChevronLeft, Play, Shuffle } from "lucide-react";
import { Link, useNavigate } from "react-router";
import { Button } from "../../components/Button";
import { FloatingActions } from "../../components/FloatingActions";
import { ExerciseRow } from "../../components/ExerciseRow";
import { Icon } from "../../components/Icon";
import { SegmentBar } from "../../components/SegmentBar";
import { EXERCISES, exerciseHref } from "../exercises";

/** Patient app, session flow screen 2: exercise list, any order. */
export default function SessionList() {
  const navigate = useNavigate();
  return (
    <main className="relative flex flex-1 flex-col">
      <div className="flex flex-1 flex-col overflow-y-auto pb-(--floating-actions-height)">
        <div className="top flex items-center gap-4 pt-8">
          <Link
            to="/patient/session-flow"
            aria-label="Back to Today"
            className="flex size-48 items-center justify-center rounded-full active:bg-fill-subtle"
          >
            <Icon icon={ChevronLeft} size={24} className="text-text-primary" />
          </Link>
          <div className="flex flex-col">
            <h1 className="text-title text-text-primary">Knee mobility</h1>
            <p className="text-body text-text-secondary">Morning · 4 exercises · 12 min</p>
          </div>
        </div>
        <div className="flex flex-col gap-16 px-16 pt-12">
          <div className="flex items-center gap-12">
            <SegmentBar done={0} total={4} />
            <span className="text-label text-text-primary">0 of 4 done</span>
          </div>
          <div className="flex items-center gap-10 text-body text-text-secondary">
            <Icon icon={Shuffle} size={18} className="text-action-primary" />
            <span>Any order you like. Tap one to see how it's done.</span>
          </div>
          <div className="divide-y divide-border-divider rounded-lg border border-border-subtle bg-surface-card">
            {EXERCISES.map((ex) => (
              <ExerciseRow
                key={ex.slug}
                href={exerciseHref(ex.slug)}
                image={ex.image}
                imagePosition={ex.imagePosition}
                title={ex.title}
                meta={ex.meta}
                tag={ex.tag}
              />
            ))}
          </div>
        </div>
      </div>
      <FloatingActions>
        <Button
          onClick={() => navigate("/patient/session-flow/quick-check")}
          leading={<Icon icon={Play} size={18} filled className="text-text-inverse" />}
        >
          Start session
        </Button>
      </FloatingActions>
    </main>
  );
}
