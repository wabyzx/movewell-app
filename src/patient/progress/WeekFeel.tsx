import { ChevronLeft, ChevronRight } from "lucide-react";
import { useId, useState, type ReactNode } from "react";
import { DayMark } from "../../components/WeekCard";
import { Icon } from "../../components/Icon";
import { feltWord, level, LEVELS, type Felt, type Week } from "./recovery";

const W = 358;
const COL = W / 7;
const H = 168;
const TOP = 52;
const BOTTOM = 150;
/** The day rings and names under the graph. */
const DAYS_H = 68;
const x = (day: number) => (day + 0.5) * COL;
const y = (felt: Felt) => TOP + (level(felt) / (LEVELS - 1)) * (BOTTOM - TOP);

/** A smooth curve that never swings past the points themselves (monotone cubic), so it can't invent a worse day. */
function smooth(p: [number, number][]) {
  const slope = p.slice(1).map(([px, py], i) => (py - p[i][1]) / (px - p[i][0]));
  const m = p.map((_, i) => {
    const a = slope[i - 1];
    const b = slope[i];
    if (a === undefined || b === undefined) return 0;
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  });
  return p
    .map(([px, py], i) => {
      if (i === 0) return `M${px} ${py}`;
      const [ox, oy] = p[i - 1];
      const d = (px - ox) / 3;
      return `C${ox + d} ${oy + m[i - 1] * d} ${px - d} ${py - m[i] * d} ${px} ${py}`;
    })
    .join("");
}

/**
 * The week card from Today with how the knee felt drawn above it. Every day has its own dashed line
 * down to its ring, so it reads as seven days to tap; a dot marks each day done, and a tap shows her
 * answer in words (feltWord: the hardest one that day). Up is easier, down is harder, no numbers.
 *
 * The title says what the box shows; later boxes do the same ("How much you did").
 * The chevrons go back through earlier weeks. The line runs on past both edges, so weeks connect.
 * One box, one thing: anything else about her progress gets a box of its own under this one.
 */
export function WeekFeel({ weeks, action }: { weeks: Week[]; action?: ReactNode }) {
  const id = useId();
  const [at, setAt] = useState(weeks.length - 1);
  const week = weeks[at];
  const doneIn = (w: Week | undefined) => w?.days.flatMap((d, i) => (d.felt === undefined ? [] : [{ i, felt: d.felt }])) ?? [];
  const done = doneIn(week);
  const last = done[done.length - 1];
  // On a harder week no word is up until she asks for one.
  const start = (w: Week) => (w.write ? null : (doneIn(w).pop()?.i ?? null));
  const [picked, setPicked] = useState<number | null>(() => start(week));
  const go = (next: number) => {
    setAt(next);
    setPicked(start(weeks[next]));
  };

  const before = doneIn(weeks[at - 1]).pop()?.felt ?? done[0].felt;
  const after = doneIn(weeks[at + 1])[0]?.felt;
  const curve = smooth([
    [-COL * 0.7, y(before)],
    ...done.map((d): [number, number] => [x(d.i), y(d.felt)]),
    ...(after === undefined ? [] : [[W + COL * 0.7, y(after)] as [number, number]]),
  ]);
  const dot = done.find((d) => d.i === picked) ?? last;
  const dx = x(dot.i);
  const dy = y(dot.felt);

  return (
    <section className="flex flex-col gap-8">
      <div className="flex items-start">
        <div className="flex flex-1 flex-col pt-8">
          <h3 className="text-title text-text-primary">How your knee felt</h3>
          <p aria-live="polite" className="text-body text-text-secondary">
            Week {week.week}
          </p>
        </div>
        <WeekButton label="Week before" icon={ChevronLeft} disabled={at === 0} onClick={() => go(at - 1)} />
        <WeekButton label="Week after" icon={ChevronRight} disabled={at === weeks.length - 1} onClick={() => go(at + 1)} />
      </div>
      <div className="relative">
        <svg viewBox={`0 0 ${W} ${H}`} fill="none" aria-hidden="true" className="block h-auto w-full overflow-visible">
          <defs>
            <linearGradient id={`${id}-beam`} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="var(--color-dial-green-300)" stopOpacity={0.8} />
              <stop offset="1" stopColor="var(--color-dial-green-200)" stopOpacity={0.1} />
            </linearGradient>
          </defs>
          {week.days.map((_, i) => (
            <path key={i} d={`M${x(i)} 4V${H}`} stroke="var(--color-border-subtle)" strokeWidth={1.5} strokeLinecap="round" strokeDasharray="1 6" />
          ))}
          {picked !== null && <path d={`M${dx - 4} ${dy}L${dx - 18} ${H}H${dx + 18}L${dx + 4} ${dy}Z`} fill={`url(#${id}-beam)`} />}
          {after === undefined && (
            <path
              d={`M${x(last.i)} ${y(last.felt)}H${W + 20}`}
              stroke="var(--color-border-strong)"
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeDasharray="0.1 8"
            />
          )}
          <path d={curve} stroke="var(--color-progress-done)" strokeWidth={4} strokeLinecap="round" />
          {done.map((d) => (
            <circle key={d.i} cx={x(d.i)} cy={y(d.felt)} r={5} fill="var(--color-surface-card)" stroke="var(--color-progress-done)" strokeWidth={3} />
          ))}
          {picked !== null && (
            <>
              <circle cx={dx} cy={dy} r={12} fill="var(--color-surface-card)" />
              <circle cx={dx} cy={dy} r={8.5} fill="var(--color-surface-emphasis)" />
            </>
          )}
        </svg>
        {picked !== null && (
          <span
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-[calc(100%+18px)] rounded-full bg-surface-emphasis px-12 py-4 text-label whitespace-nowrap text-text-inverse"
            style={{
              left: `clamp(56px, ${(dx / W) * 100}%, calc(100% - 56px))`,
              // The graph scales with the box, the day rings under it don't.
              top: `calc((100% - ${DAYS_H}px) * ${dy / H})`,
            }}
          >
            {feltWord(dot.felt)}
          </span>
        )}

        {/* The same seven days as the week card on Today. */}
        <div className="grid grid-cols-7 pt-4" style={{ height: DAYS_H }}>
          {week.days.map((d, i) => (
            <div key={i} className="flex flex-col items-center gap-4">
              <DayMark state={d.state} />
              <span className={`text-text-primary ${d.state === "today" || i === picked ? "text-label" : "text-body-small"}`}>{d.label}</span>
            </div>
          ))}
        </div>

        {/* A whole column is the tap area, from the top of the line to the day's name. */}
        <div className="absolute inset-0 grid grid-cols-7">
          {week.days.map((d, i) =>
            d.felt === undefined ? (
              <span key={i} />
            ) : (
              <button
                key={i}
                type="button"
                aria-pressed={picked === i}
                aria-label={`${d.name}: ${feltWord(d.felt)}`}
                onClick={() => setPicked(i)}
                className="rounded-md active:bg-fill-subtle"
              />
            ),
          )}
        </div>
      </div>
      {week.write && (
        <div className="mt-8 flex items-center justify-between gap-8 border-t border-border-divider pt-16">
          <p className="text-body text-text-primary">More pain?</p>
          {action}
        </div>
      )}
    </section>
  );
}

function WeekButton({ label, icon, disabled, onClick }: { label: string; icon: typeof ChevronLeft; disabled: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="flex size-48 items-center justify-center rounded-full text-text-primary last:-mr-12 active:bg-fill-subtle disabled:opacity-30"
    >
      <Icon icon={icon} />
    </button>
  );
}
