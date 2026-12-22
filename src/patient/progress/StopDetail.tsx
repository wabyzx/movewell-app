import { ExerciseRow } from "../../components/ExerciseRow";
import { MessageCard } from "../../components/MessageCard";
import { exerciseHref, findExercise } from "../exercises";
import { CURRENT_MILESTONE, type Step, type Stop } from "./recovery";
import { MilestoneRow } from "./parts";
import { StopList } from "./StopList";

function eyebrow(stop: Stop) {
  if (stop.kind === "milestone") return stop.order;
  const { steps } = CURRENT_MILESTONE;
  return `Step ${steps.indexOf(stop) + 1} of ${steps.length}`;
}

/** One step or one milestone, in the patient's words. A step ends with the way to its milestone. */
export function StopDetail({ stop, onSelect }: { stop: Stop; onSelect: (id: string) => void }) {
  return (
    <div className="flex flex-col gap-24 px-16 pb-24">
      <div className="flex flex-col pr-56">
        <p className="text-body text-text-secondary">{eyebrow(stop)}</p>
        <h2 className="text-title-large text-text-primary">{stop.title}</h2>
      </div>
      <Info stop={stop} />
      {stop.kind === "step" ? <StepBody step={stop} /> : stop.steps.length > 0 && <StopList stops={stop.steps} onSelect={onSelect} />}
      {stop.kind === "step" && (
        <MilestoneRow flag onOpen={() => onSelect(CURRENT_MILESTONE.id)} className="min-h-72 border-t border-border-divider" />
      )}
    </div>
  );
}

/**
 * What to know about it, in one line on the app's info card: blue for something to know, green once Vesela
 * has marked it as reached.
 */
function Info({ stop }: { stop: Stop }) {
  if (stop.kind === "step") {
    return stop.state === "done" ? (
      <MessageCard tone="success" title={stop.check} body="Checked by Vesela" />
    ) : (
      <MessageCard tone="info" title={stop.check} />
    );
  }
  const line = stop.safety ?? (stop.steps.length === 0 ? "Vesela adds the steps later" : undefined);
  return line && <MessageCard tone="info" title={line} />;
}

function StepBody({ step }: { step: Step }) {
  return (
    <>
      <div className="flex flex-col gap-4">
        <h3 className="text-subtitle text-text-primary">Exercises</h3>
        <div className="-mx-12 flex flex-col">
          {step.exercises.map((slug) => {
            const ex = findExercise(slug)?.ex;
            return (
              ex && (
                <ExerciseRow
                  key={slug}
                  href={`${exerciseHref(slug)}?preview=1`}
                  image={ex.image}
                  imagePosition={ex.imagePosition}
                  title={ex.title}
                  meta={ex.meta}
                />
              )
            );
          })}
        </div>
      </div>
    </>
  );
}
