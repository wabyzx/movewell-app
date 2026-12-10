import { useEffect, useState, type ReactNode } from "react";

/**
 * Milestone card from Figma "Milestone card" (node 1466:6702).
 *
 * The trail (done / current / upcoming exercise nodes and the flag) is the Figma illustration,
 * drawn inline at its captured geometry so it can move. Colours use semantic roles where one fits
 * (surface-emphasis, progress-done, text-secondary); the dotted line and halo are decorative tints.
 *
 * `frosted`: for screens with AuroraBackground, the same material as OptionCard (translucent card
 * fill, backdrop blur, no outline) so the glow tints through. Default is solid with border-subtle,
 * like the other content cards.
 *
 * Entrance: the done node pops in with its check, then the walked line draws on to the current
 * node, which travels with its tip and settles there with its halo. Reduced motion: the final state.
 */

/** Walked path, node 1 (14,38) to node 2 (76,28): one cubic Bézier. */
const WALK = { p0: [14, 38], p1: [24.3, 36.3], p2: [55.7, 28], p3: [76, 28] } as const;
const WALK_D = "M14 38C24.3 36.3 55.7 28 76 28";

/** Timeline, ms after mount. Starts once the week ring has mostly counted up. */
const POP_AT = 900;
const POP_MS = 420;
const WALK_AT = 1250;
const WALK_MS = 750;
const HALO_MS = 360;
const END = WALK_AT + WALK_MS + HALO_MS;

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const easeOutExpo = (x: number) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x));
/** Ease-out with a small overshoot, for the pop. */
const easeOutBack = (x: number) => Math.max(0, 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2));

function bezier(u: number) {
  const m = 1 - u;
  const at = (i: 0 | 1) =>
    m * m * m * WALK.p0[i] + 3 * m * m * u * WALK.p1[i] + 3 * m * u * u * WALK.p2[i] + u * u * u * WALK.p3[i];
  return [at(0), at(1)] as const;
}

/** Milliseconds since mount, ticking until `end`; reduced motion jumps straight to the end. */
function useElapsed(end: number) {
  const [ms, setMs] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setMs(end);
      return;
    }
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = now - start;
      setMs(Math.min(t, end));
      if (t < end) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [end]);
  return ms;
}

function Trail() {
  const t = useElapsed(END);
  const pop = clamp01((t - POP_AT) / POP_MS);
  const doneScale = pop === 0 ? 0 : easeOutBack(pop);
  const walk = easeOutExpo(clamp01((t - WALK_AT) / WALK_MS));
  const [cx, cy] = bezier(walk);
  const ringScale = t < WALK_AT ? 0 : 0.5 + 0.5 * clamp01(walk / 0.35);
  const halo = easeOutBack(clamp01((t - WALK_AT - WALK_MS * 0.7) / HALO_MS));

  return (
    <svg viewBox="0 0 322 48" className="h-auto w-full overflow-visible" fill="none" aria-hidden="true">
      {/* Upcoming path: dotted line from the done node to the flag.
          Graphite 400 here and Deep green 200 on the halo are decorative tints with no semantic role. */}
      <path
        d="M14 38C24.3 36.3 55.7 28 76 28S116 38 136 38 176 28 196 28 236 38 254 38 290 32.5 304 30"
        stroke="var(--color-graphite-400)"
        strokeWidth={2}
        strokeLinecap="round"
        strokeDasharray="1 6.6"
      />
      {/* Walked path, drawn on. */}
      <path
        d={WALK_D}
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1 - walk}
        stroke="var(--color-surface-emphasis)"
        strokeWidth={3.5}
        strokeLinecap="round"
      />

      {/* Upcoming nodes and the flag. */}
      {[
        [136, 38],
        [196, 28],
        [254, 38],
      ].map(([x, y]) => (
        <circle
          key={x}
          cx={x}
          cy={y}
          r={5}
          fill="var(--color-surface-card)"
          stroke="var(--color-text-secondary)"
          strokeWidth={1.5}
        />
      ))}
      <path d="M304 31V2" stroke="var(--color-surface-emphasis)" strokeWidth={2} strokeLinecap="round" />
      <path
        d="M305 2L321 7.5L305 13V2Z"
        fill="var(--color-progress-done)"
        stroke="var(--color-progress-done)"
        strokeWidth={1.5}
        strokeLinejoin="round"
      />

      {/* Done node with its check: pops in. */}
      <g transform={`translate(14 38) scale(${doneScale})`}>
        <circle r={8} fill="var(--color-surface-emphasis)" />
        <path
          d="M-3.8 0.2L-1.2 2.8L3.8 -2.4"
          stroke="var(--color-text-inverse)"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>

      {/* Current node: rides the tip of the walked line, then its halo blooms. */}
      <g transform={`translate(${cx.toFixed(2)} ${cy.toFixed(2)})`}>
        <circle r={10 * halo} fill="var(--color-deep-green-200)" />
        <circle
          r={9 * ringScale}
          fill="var(--color-surface-card)"
          stroke="var(--color-surface-emphasis)"
          strokeWidth={ringScale ? 3.5 : 0}
        />
      </g>
    </svg>
  );
}

export function MilestoneCard({
  eyebrow,
  title,
  percent,
  working,
  frosted = false,
}: {
  eyebrow: string;
  title: string;
  percent: number;
  working: ReactNode;
  frosted?: boolean;
}) {
  const material = frosted ? "bg-surface-card/75 backdrop-blur-xl" : "border border-border-subtle bg-surface-card";
  return (
    <div className={`flex w-full flex-col gap-16 rounded-lg p-16 shadow-card ${material}`}>
      <div className="flex w-full items-start justify-between gap-8">
        <div className="flex flex-col">
          <p className="text-body text-text-secondary">{eyebrow}</p>
          <p className="text-title text-text-primary">{title}</p>
        </div>
        <div className="flex shrink-0 items-center rounded-full bg-state-now px-12 py-4">
          <p className="text-body-emphasized text-text-primary">{percent}%</p>
        </div>
      </div>
      <Trail />
      <p className="text-body text-text-primary">
        Working on: <span className="text-body-emphasized">{working}</span>
      </p>
    </div>
  );
}
