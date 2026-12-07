import type { CSSProperties } from "react";

/**
 * Soft, slowly drifting aurora behind a screen. Decorative only: it sits absolutely inside
 * a `relative` parent, ignores taps and is hidden from screen readers. Put the screen's
 * content after it (also `relative`) so the content paints on top.
 *
 * Based on Aceternity UI's "Aurora Background", rebuilt for this project:
 * - light green from our palette instead of Tailwind blues and violets, and stripes in
 *   bg/screen so it blends into the screen colour (no light/dark invert trick),
 * - a background layer, not a wrapper with its own <main> and 100vh height (screens own
 *   their layout, see CLAUDE.md),
 * - no `cn` helper and no Tailwind v3 config plugin: the colours are our token variables,
 *   the animation is `animate-aurora` in src/styles/index.css,
 * - it stands still for people who ask for reduced motion.
 */

// Stripes in the screen colour cut the aurora into soft bands.
const STRIPES =
  "repeating-linear-gradient(100deg, var(--color-bg-screen) 0%, var(--color-bg-screen) 7%, transparent 10%, transparent 12%, var(--color-bg-screen) 16%)";

// Primitives on purpose: these are decorative washes, and the matching semantic roles
// (state/now, state/now-tint, feedback/success-bg) mean something else.
const AURORA =
  "repeating-linear-gradient(100deg, var(--color-dial-green-300) 10%, var(--color-deep-green-200) 15%, var(--color-dial-green-200) 20%, var(--color-dial-green-50) 25%, var(--color-dial-green-400) 30%)";

// Strongest in the top right corner, gone by the lower half. The second gradient fades the
// very top edge so there is no hard line under the status bar.
const MASK = "radial-gradient(ellipse at 100% 0%, black 10%, transparent 70%), linear-gradient(to bottom, transparent, black 48px)";

export function AuroraBackground({ showRadialGradient = true }: { showRadialGradient?: boolean }) {
  const vars = {
    "--aurora-stripes": STRIPES,
    "--aurora-colors": AURORA,
    ...(showRadialGradient && {
      maskImage: MASK,
      WebkitMaskImage: MASK,
      maskComposite: "intersect",
      WebkitMaskComposite: "source-in",
    }),
  } as CSSProperties;

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div
        style={vars}
        className="absolute -inset-12 opacity-80 blur-[10px] will-change-transform [background-image:var(--aurora-stripes),var(--aurora-colors)] [background-position:50%_50%,50%_50%] [background-size:300%,200%] after:absolute after:inset-0 after:mix-blend-multiply after:content-[''] after:[background-image:var(--aurora-stripes),var(--aurora-colors)] after:[background-size:200%,100%] after:animate-aurora motion-reduce:after:animate-none"
      />
    </div>
  );
}
