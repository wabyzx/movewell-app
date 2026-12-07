import type { CSSProperties } from "react";

/**
 * Soft, slowly drifting aurora behind a screen: a few large radial glows in light green that
 * float around and overlap. Decorative only: it sits absolutely inside a `relative` parent,
 * ignores taps and is hidden from screen readers. Put the screen's content after it (also
 * `relative`) so the content paints on top.
 *
 * Started from Aceternity UI's "Aurora Background", rebuilt for this project:
 * - radial glows instead of the striped band, in the lightest greens of our palette,
 * - a background layer, not a wrapper with its own <main> and 100vh height (screens own
 *   their layout, see CLAUDE.md),
 * - no `cn` helper and no Tailwind v3 config plugin: colours are our token variables,
 *   the motion is `animate-aurora` in src/styles/index.css,
 * - it stands still for people who ask for reduced motion.
 *
 * Colours are primitives on purpose: these are decorative washes, and the matching semantic
 * roles (state/now-tint, feedback/success-bg) mean something else.
 */

type Blob = {
  color: string;
  /** Position and size in % of the screen; size is the width, the glow is a circle. */
  top: string;
  left: string;
  size: string;
  /** Drift path: two waypoints, in % of the blob's own size. */
  path: [string, string, string, string];
  duration: string;
  delay: string;
};

const BLOBS: Blob[] = [
  { color: "var(--color-dial-green-200)", top: "-15%", left: "35%", size: "90%", path: ["-20%", "15%", "10%", "25%"], duration: "28s", delay: "0s" },
  { color: "var(--color-deep-green-100)", top: "25%", left: "-40%", size: "100%", path: ["25%", "-10%", "15%", "20%"], duration: "34s", delay: "-8s" },
  { color: "var(--color-dial-green-100)", top: "55%", left: "30%", size: "95%", path: ["-25%", "-15%", "10%", "-25%"], duration: "31s", delay: "-15s" },
  { color: "var(--color-dial-green-200)", top: "80%", left: "-20%", size: "80%", path: ["20%", "-20%", "35%", "5%"], duration: "37s", delay: "-21s" },
];

export function AuroraBackground({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`.trim()}>
      {BLOBS.map((b, i) => (
        <div
          key={i}
          className="absolute aspect-square rounded-full opacity-70 will-change-transform animate-aurora motion-reduce:animate-none"
          style={
            {
              top: b.top,
              left: b.left,
              width: b.size,
              background: `radial-gradient(circle, ${b.color} 0%, transparent 70%)`,
              "--x1": b.path[0],
              "--y1": b.path[1],
              "--x2": b.path[2],
              "--y2": b.path[3],
              animationDuration: b.duration,
              animationDelay: b.delay,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
