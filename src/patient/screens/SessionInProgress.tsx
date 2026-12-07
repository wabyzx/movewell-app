import { ChevronLeft, Play } from "lucide-react";
import { Link, useNavigate } from "react-router";
import { Button } from "../../components/Button";
import { FloatingActions } from "../../components/FloatingActions";
import { ExerciseRow } from "../../components/ExerciseRow";
import { Icon } from "../../components/Icon";
import { SegmentBar } from "../../components/SegmentBar";
import { EXERCISES, exerciseHref, type Exercise } from "../exercises";

// Done out of order: quad sets and ankle pumps first.
const DONE_SLUGS = ["quad-sets", "ankle-pumps"];
const TO_DO = EXERCISES.filter((ex) => !DONE_SLUGS.includes(ex.slug));
const DONE = EXERCISES.filter((ex) => DONE_SLUGS.includes(ex.slug));

function row(ex: Exercise, done?: boolean) {
  return (
    <ExerciseRow
      key={ex.slug}
      href={exerciseHref(ex.slug)}
      image={ex.image}
      imagePosition={ex.imagePosition}
      title={ex.title}
      meta={ex.meta}
      tag={done ? undefined : ex.tag}
      done={done}
    />
  );
}

/** Patient app, session flow screen 3: session in progress, done out of order. */
export default function SessionInProgress() {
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
            <p className="text-body text-text-secondary">Morning · 2 left · about 6 min</p>
          </div>
        </div>
        <div className="flex flex-col gap-16 px-16 pt-12">
          <div className="flex items-center gap-12">
            <SegmentBar done={2} total={4} />
            <span className="text-label text-text-primary">2 of 4 done</span>
          </div>

          <p className="text-label tracking-wide text-text-secondary uppercase">To do · 2</p>
          <div className="-mt-8 divide-y divide-border-divider rounded-lg border border-border-subtle bg-surface-card">
            {TO_DO.map((ex) => row(ex))}
          </div>

          <p className="text-label tracking-wide text-text-secondary uppercase">Done · 2</p>
          <div className="-mt-8 divide-y divide-border-divider rounded-lg border border-border-subtle bg-surface-card">
            {DONE.map((ex) => row(ex, true))}
          </div>
        </div>
      </div>
      <FloatingActions>
        <Button
          onClick={() => navigate(exerciseHref(TO_DO[0].slug))}
          leading={<Icon icon={Play} size={18} filled className="text-text-inverse" />}
        >
          Continue
        </Button>
      </FloatingActions>
    </main>
  );
}
