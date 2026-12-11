import { useEffect, useRef } from "react";

/**
 * Progress ring from Figma "Progress ring" (node 1466:6677), made live.
 *
 * The rings are drawn, not exported: soft organic loops that echo each other like the growth rings
 * of a tree trunk, and slowly drift (each ring is the same few sine waves around a circle, a little
 * out of phase with its neighbours). The green progress line rides the middle ring from 12 o'clock
 * clockwise, so it always follows the contour while it moves.
 *
 * On mount the line grows to `percent`, the marker travels with its tip and the number counts up.
 * Reduced motion: still rings, the final value straight away.
 *
 * Colours are palette primitives on purpose, like AuroraBackground: decorative washes, not roles.
 */

const SIZE = 280;
const C = SIZE / 2;
const POINTS = 48;
/** Count-up and line growth. */
const LOAD_MS = 1600;
const LOAD_DELAY_MS = 250;

/** Shared wobble: harmonic k, amplitude (fraction of radius), drift speed (rad/s), phase. */
const WAVES = [
  { k: 2, a: 0.03, w: 0.21, p: 0.4 },
  { k: 3, a: 0.025, w: -0.17, p: 1.9 },
  { k: 4, a: 0.014, w: 0.29, p: 3.1 },
  { k: 5, a: 0.008, w: -0.37, p: 0.8 },
];

type Ring = { r: number; lag: number; fill?: string; stroke: string; strokeWidth: number; blur?: boolean };

/** Decorative rings: primitives on purpose (light washes with no semantic role), like AuroraBackground.
 * The progress line and marker use semantic roles. Outside in. `lag` shifts the wobble a little per ring so neighbours echo rather than copy. */
const RINGS: Ring[] = [
  { r: 132, lag: 0, fill: "var(--color-deep-green-100)", stroke: "var(--color-deep-green-200)", strokeWidth: 1.3, blur: true },
  { r: 123, lag: 0.25, stroke: "var(--color-deep-green-200)", strokeWidth: 0.8 },
  { r: 113, lag: 0.5, fill: "var(--color-deep-green-100)", stroke: "var(--color-deep-green-200)", strokeWidth: 1.1 },
  { r: 104, lag: 0.75, stroke: "var(--color-deep-green-200)", strokeWidth: 0.8 },
  { r: 95, lag: 1, fill: "var(--color-deep-green-100)", stroke: "var(--color-deep-green-200)", strokeWidth: 0.9 },
];
/** The ring the progress line follows. */
const TRACK = 2;

/** For TopographyBackground: the ring's wobble and its track, so the contour lines carry on its exact shape. */
export const RING_WAVES = WAVES;
/** The drawing's own size; the ring scales to its box (see `className`), the lines read the box to match. */
export const RING_SIZE = SIZE;
export const RING_TRACK = { r: RINGS[TRACK].r, lag: RINGS[TRACK].lag };

/**
 * Contour mode (`contours`), for a screen with TopographyBackground: only the plateau inside the track
 * and the track line, in the contours' colour. The background draws every other ring, 16px apart, so the
 * ring and the lines are one drawing instead of tight rings with a second set of lines on top.
 */
// The inside is the same kind of soft radial glow as the aurora blobs (dial-green-200 fading out), not a
// flat mint disc, so the top of the hill picks up the screen's colour instead of sitting on it.
const CONTOUR_RINGS: Ring[] = [
  { ...RINGS[TRACK], fill: "url(#progress-ring-glow)", stroke: "var(--color-deep-green-300)", strokeWidth: 1 },
];

/** Closed smooth loop through POINTS points, starting at 12 o'clock and going clockwise. */
function ringPath(r: number, t: number, lag: number) {
  const pts: [number, number][] = [];
  for (let i = 0; i < POINTS; i++) {
    const th = -Math.PI / 2 + (i / POINTS) * Math.PI * 2;
    let f = 1;
    for (const wv of WAVES) f += wv.a * Math.sin(wv.k * th + wv.p + wv.w * t + lag);
    pts.push([C + r * f * Math.cos(th), C + r * f * Math.sin(th)]);
  }
  // Catmull-Rom through the points, as cubic Béziers.
  let d = `M${pts[0][0].toFixed(2)} ${pts[0][1].toFixed(2)}`;
  for (let i = 0; i < POINTS; i++) {
    const p0 = pts[(i - 1 + POINTS) % POINTS];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % POINTS];
    const p3 = pts[(i + 2) % POINTS];
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += `C${c1x.toFixed(2)} ${c1y.toFixed(2)} ${c2x.toFixed(2)} ${c2y.toFixed(2)} ${p2[0].toFixed(2)} ${p2[1].toFixed(2)}`;
  }
  return `${d}Z`;
}

/** Fast at first, settling gently (exponential ease-out). */
function easeOutExpo(x: number) {
  return x >= 1 ? 1 : 1 - Math.pow(2, -10 * x);
}

export function ProgressRing({
  percent,
  label,
  contours = false,
  className = "w-[280px]",
}: {
  percent: number;
  label: string;
  /** Draw only the plateau and the track: the rings around it come from TopographyBackground. */
  contours?: boolean;
  /** Width of the ring (it stays square and the drawing scales; the number keeps its size). Default 280px. */
  className?: string;
}) {
  const clamped = Math.max(0, Math.min(100, percent));
  const rings = contours ? CONTOUR_RINGS : RINGS;
  const fillRefs = useRef<(SVGPathElement | null)[]>([]);
  const lineRefs = useRef<(SVGPathElement | null)[]>([]);
  const arcRef = useRef<SVGPathElement>(null);
  const markerRef = useRef<SVGCircleElement>(null);
  const numberRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    const start = performance.now();

    function draw(now: number) {
      const t = reduce ? 0 : (now - start) / 1000;
      const loaded = reduce ? 1 : easeOutExpo(Math.max(0, now - start - LOAD_DELAY_MS) / LOAD_MS);
      const value = clamped * loaded;

      rings.forEach((ring, i) => {
        const d = ringPath(ring.r, t, ring.lag);
        fillRefs.current[i]?.setAttribute("d", d);
        lineRefs.current[i]?.setAttribute("d", d);
      });
      const arc = arcRef.current;
      const marker = markerRef.current;
      if (arc && marker) {
        arc.setAttribute("d", ringPath(RINGS[TRACK].r, t, RINGS[TRACK].lag));
        arc.setAttribute("stroke-dashoffset", String(100 - value));
        const tip = arc.getPointAtLength(arc.getTotalLength() * (value / 100));
        marker.setAttribute("cx", tip.x.toFixed(2));
        marker.setAttribute("cy", tip.y.toFixed(2));
      }
      if (numberRef.current) numberRef.current.textContent = `${Math.round(value)}%`;

      if (!reduce) frame = requestAnimationFrame(draw);
    }
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [clamped, rings]);

  return (
    <div className={`relative aspect-square shrink-0 ${className}`}>
      <svg
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        className="absolute inset-0 size-full overflow-visible"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <filter id="progress-ring-soft" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="12" />
          </filter>
          {/* Contour mode's inside: like AuroraBackground's blobs, strongest in the middle, gone at the track. */}
          <radialGradient id="progress-ring-glow">
            <stop offset="0%" stopColor="var(--color-dial-green-200)" stopOpacity={0.7} />
            <stop offset="100%" stopColor="var(--color-dial-green-200)" stopOpacity={0} />
          </radialGradient>
        </defs>
        {rings.map((ring, i) => (
          <g key={ring.r}>
            {ring.fill && (
              <path
                ref={(el) => void (fillRefs.current[i] = el)}
                d={ringPath(ring.r, 0, ring.lag)}
                fill={ring.fill}
                filter={ring.blur ? "url(#progress-ring-soft)" : undefined}
              />
            )}
            <path
              ref={(el) => void (lineRefs.current[i] = el)}
              d={ringPath(ring.r, 0, ring.lag)}
              stroke={ring.stroke}
              strokeWidth={ring.strokeWidth}
            />
          </g>
        ))}
        <path
          ref={arcRef}
          d={ringPath(RINGS[TRACK].r, 0, RINGS[TRACK].lag)}
          stroke="var(--color-progress-done)"
          strokeWidth={2}
          strokeLinecap="round"
          pathLength={100}
          strokeDasharray={100}
          strokeDashoffset={100}
        />
        <circle
          ref={markerRef}
          cx={C}
          cy={C - RINGS[TRACK].r}
          r={8}
          fill="var(--color-action-primary)"
          stroke="var(--color-text-inverse)"
          strokeWidth={3}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <p className="text-display-hero text-text-primary tabular-nums">
          <span ref={numberRef} aria-hidden="true">
            0%
          </span>
          <span className="sr-only">{clamped}%</span>
        </p>
        <p className="text-body-large text-text-secondary">{label}</p>
      </div>
    </div>
  );
}
