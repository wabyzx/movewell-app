import { ArrowRight } from "lucide-react";
import { Icon } from "../../components/Icon";
import { findExercise } from "../exercises";
import { EXERCISE_PROGRESS, type Gain } from "./recovery";

/** Half a dot, so they end on the line's edges. Both dots are small and the same size: a bigger one reads as a slider. */
const EDGE = 6;
/** The shortest line, so a small gain (19 to 20 reps) still shows as one between the two dots. */
const SHORTEST = 28;

/**
 * "Exercise progress": what she could do in her first session of an exercise and the most she has done since.
 *
 * Every row has its own scale, from 0 to her best, so reps, seconds and high counts can sit together: the pale
 * part is what she could do at the start, the green part what she has gained. The numbers stay in one column on
 * the right. It uses her best, so a lighter day or a harder week never makes a line shorter. Only exercises that
 * have grown are here, three at most.
 */
export function ThenAndNow({ gains = EXERCISE_PROGRESS }: { gains?: Gain[] }) {
  return (
    <section className="flex flex-col gap-20">
      <h3 className="text-title text-text-primary">Exercise progress</h3>
      <ul className="flex flex-col gap-20">
        {gains.map((gain) => (
          <Row key={gain.slug} {...gain} />
        ))}
      </ul>
      <p aria-hidden="true" className="flex flex-wrap gap-x-16 text-body-small text-text-secondary">
        <span className="flex items-center gap-8">
          <span className="size-8 rounded-full border-2 border-progress-done bg-surface-card" />
          First session
        </span>
        <span className="flex items-center gap-8">
          <span className="size-8 rounded-full bg-surface-emphasis" />
          Best so far
        </span>
      </p>
    </section>
  );
}

function Row({ slug, first, best, unit }: Gain) {
  const start = `min(${EDGE}px + ${first / best} * (100% - ${2 * EDGE}px), 100% - ${EDGE + SHORTEST}px)`;
  return (
    <li className="flex flex-col gap-4">
      <div className="flex items-baseline justify-between gap-16">
        <span className="min-w-0 text-body text-text-primary">{findExercise(slug)?.ex.title}</span>
        <span className="sr-only">
          {first} {unit} in your first session, {best} {unit} at best
        </span>
        <span aria-hidden="true" className="flex shrink-0 items-center gap-4 text-body text-text-secondary tabular-nums">
          {first}
          <Icon icon={ArrowRight} size={16} />
          <span className="text-body-emphasized text-text-primary">
            {best} {unit}
          </span>
        </span>
      </div>
      <div aria-hidden="true" className="relative h-20">
        <span className="absolute inset-x-0 top-8 h-4 rounded-full bg-state-now-tint" />
        <span className="absolute top-8 right-6 h-4 bg-progress-done" style={{ left: `calc(${start})` }} />
        <span
          className="absolute top-10 size-12 -translate-1/2 rounded-full border-3 border-progress-done bg-surface-card"
          style={{ left: `calc(${start})` }}
        />
        <span className="absolute top-4 right-0 size-12 rounded-full bg-surface-emphasis" />
      </div>
    </li>
  );
}
