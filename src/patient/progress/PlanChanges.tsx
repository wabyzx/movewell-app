import { useState } from "react";
import { MessageCard } from "../../components/MessageCard";
import { findExercise } from "../exercises";
import type { PlanHistory } from "./recovery";

const W = 326;
const H = 120;
const TOP = 52;
const BOTTOM = 104;
const CORNER = 10;
/** The dates under the graph. */
const DATES_H = 28;

/**
 * Not used right now. It was a box on Progress, but it explains the plan and doesn't show progress. It could sit behind
 * "See why" on the exercise screen; if not, delete this file and PLAN_CHANGES in recovery.ts.
 *
 * Why today's exercise is lighter, or asks for more: one exercise, the one that changed last. Each step is a
 * change the app made inside Vesela's limits, one column wide however many days it lasted; a tap shows what
 * changed and why. Up is more, down is lighter. The last four steps at most.
 */
export function PlanChanges({ history }: { history: PlanHistory }) {
  const { slug, unit } = history;
  const steps = history.steps.slice(-4);
  const [picked, setPicked] = useState(steps.length - 1);
  const amounts = steps.map((s) => s.amount);
  const min = Math.min(...amounts);
  const range = Math.max(...amounts) - min || 1;
  const col = W / steps.length;
  const x = (i: number) => (i + 0.5) * col;
  const y = (i: number) => BOTTOM - ((amounts[i] - min) / range) * (BOTTOM - TOP);
  const last = steps.length - 1;

  // The stairs, with soft corners. Solid up to today, dotted from there on, like the week's line.
  let line = `M2 ${y(0)}`;
  for (let i = 1; i < steps.length; i++) {
    const edge = i * col;
    const down = Math.sign(y(i) - y(i - 1));
    const r = Math.min(CORNER, Math.abs(y(i) - y(i - 1)) / 2);
    line += `H${edge - r}Q${edge} ${y(i - 1)} ${edge} ${y(i - 1) + down * r}V${y(i) - down * r}Q${edge} ${y(i)} ${edge + r} ${y(i)}`;
  }
  line += `H${x(last)}`;

  const step = steps[picked];
  return (
    <section className="flex flex-col gap-12">
      <div className="flex flex-col">
        <h3 className="text-title text-text-primary">Changes to your plan</h3>
        <p className="text-body text-text-secondary">{findExercise(slug)?.ex.title}</p>
      </div>

      <div className="relative">
        <svg viewBox={`0 0 ${W} ${H}`} fill="none" aria-hidden="true" className="block h-auto w-full overflow-visible">
          {steps.map((_, i) => (
            <path key={i} d={`M${x(i)} ${y(i) + 14}V${H}`} stroke="var(--color-border-subtle)" strokeWidth={1.5} strokeLinecap="round" strokeDasharray="1 6" />
          ))}
          <path d={`M${x(last)} ${y(last)}H${W}`} stroke="var(--color-border-strong)" strokeWidth={2.5} strokeLinecap="round" strokeDasharray="0.1 8" />
          <path d={line} stroke="var(--color-progress-done)" strokeWidth={4} strokeLinecap="round" />
          {steps.map((_, i) =>
            i === picked ? (
              <g key={i}>
                <circle cx={x(i)} cy={y(i)} r={12} fill="var(--color-surface-card)" />
                <circle cx={x(i)} cy={y(i)} r={8.5} fill="var(--color-surface-emphasis)" />
              </g>
            ) : (
              <circle key={i} cx={x(i)} cy={y(i)} r={5} fill="var(--color-surface-card)" stroke="var(--color-progress-done)" strokeWidth={3} />
            ),
          )}
        </svg>
        {/* Every step carries its number, so the graph reads without a tap; the picked one is the label. */}
        {steps.map((s, i) => (
          <span
            key={i}
            aria-hidden="true"
            className={`pointer-events-none absolute -translate-x-1/2 whitespace-nowrap tabular-nums ${
              i === picked
                ? "-translate-y-[calc(100%+18px)] rounded-full bg-surface-emphasis px-12 py-4 text-label text-text-inverse"
                : "-translate-y-[calc(100%+10px)] text-body text-text-secondary"
            }`}
            style={{ left: `${(x(i) / W) * 100}%`, top: `calc((100% - ${DATES_H}px) * ${y(i) / H})` }}
          >
            {s.amount}
            {i === picked && ` ${unit}`}
          </span>
        ))}
        <div aria-hidden="true" className="grid grid-flow-col auto-cols-fr items-end" style={{ height: DATES_H }}>
          {steps.map((s, i) => (
            <span key={i} className={`text-center text-text-primary ${i === picked ? "text-label" : "text-body-small"}`}>
              {s.date}
            </span>
          ))}
        </div>
        {/* A whole column is the tap area, from the top of the graph to the date. */}
        <div className="absolute inset-0 grid grid-flow-col auto-cols-fr">
          {steps.map((s, i) => (
            <button
              key={i}
              type="button"
              aria-pressed={i === picked}
              aria-label={`${s.date}: ${s.amount} ${unit}`}
              onClick={() => setPicked(i)}
              className="rounded-md active:bg-fill-subtle"
            />
          ))}
        </div>
      </div>

      <div aria-live="polite">
        <MessageCard tone="info" title={step.why} body={step === history.steps[0] ? "Vesela chose the start." : "Vesela set the rule."} />
      </div>
    </section>
  );
}
