import { useLayoutEffect, useMemo, useRef, type CSSProperties } from "react";

/**
 * Progressive edge blur: content gets blurrier the closer it is to one edge.
 *
 * Ported from React Bits "GradualBlur" (JS-CSS variant, reactbits.dev/animations/gradual-blur)
 * to TypeScript. Changes from the original: no hover boost (the patient app has no hover
 * styles), no separate CSS file (pointer-events-none is a Tailwind class), page target dropped
 * (screens never use position: fixed, see CLAUDE.md).
 *
 * It sits absolutely inside a `relative` parent. With `autoHide`, it finds the scrolling
 * sibling and fades out when there is nothing left to scroll towards its edge.
 */

type Edge = "top" | "bottom" | "left" | "right";
type Curve = "linear" | "bezier" | "ease-in" | "ease-out" | "ease-in-out";

const CURVES: Record<Curve, (t: number) => number> = {
  linear: (t) => t,
  bezier: (t) => t * t * (3 - 2 * t),
  "ease-in": (t) => t * t,
  "ease-out": (t) => 1 - (1 - t) * (1 - t),
  "ease-in-out": (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
};

const DIRECTIONS: Record<Edge, string> = { top: "to top", bottom: "to bottom", left: "to left", right: "to right" };

const clamp01 = (value: number) => Math.min(Math.max(value, 0), 1);
const toLength = (value: number | string) => (typeof value === "number" ? `${value}px` : value);
const toTime = (value: number | string) => (typeof value === "number" ? `${value}s` : value);

const scrolls = (node: Element, vertical: boolean) => {
  const style = getComputedStyle(node);
  return /(auto|scroll|overlay)/.test(vertical ? style.overflowY : style.overflowX);
};

/** The scrolling sibling of the blur, or its parent if that is what scrolls. */
const findScroller = (root: HTMLElement, vertical: boolean): HTMLElement | null => {
  const parent = root.parentElement;
  if (!parent) return null;
  const sibling = Array.from(parent.children).find((child) => child !== root && scrolls(child, vertical));
  return (sibling as HTMLElement | undefined) ?? (scrolls(parent, vertical) ? parent : null);
};

export interface GradualBlurProps {
  position?: Edge;
  /** Depth of the blur from its edge. Numbers are px. */
  height?: number | string;
  /** For top/bottom: optional width, centred. For left/right: the depth (falls back to height). */
  width?: number | string;
  /** Maximum blur is strength x 12px. */
  strength?: number;
  /** Number of stacked blur layers, 1 to 16. */
  layers?: number;
  curve?: Curve;
  exponential?: boolean;
  opacity?: number;
  saturation?: number;
  /** A colour washed in towards the edge. Use a token, e.g. var(--color-bg-screen). */
  tint?: string;
  /** Fade out when the scroller can't scroll any further towards this edge. */
  autoHide?: boolean;
  duration?: number | string;
  easing?: string;
  zIndex?: number;
  className?: string;
  style?: CSSProperties;
}

export function GradualBlur({
  position = "bottom",
  height = "6rem",
  width,
  strength = 2,
  layers = 8,
  curve = "linear",
  exponential = true,
  opacity = 1,
  saturation = 1,
  tint = "transparent",
  autoHide = false,
  duration = 0.3,
  easing = "ease-out",
  zIndex = 1,
  className = "",
  style,
}: GradualBlurProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const edge: Edge = DIRECTIONS[position] ? position : "bottom";
  const vertical = edge === "top" || edge === "bottom";

  const stack = useMemo(() => {
    const count = Math.min(Math.max(Math.round(layers) || 1, 1), 16);
    const shape = CURVES[curve] ?? CURVES.linear;
    const maxBlur = Math.max(strength, 0) * 12;
    const level = (u: number) => {
      const t = shape(clamp01(u));
      return maxBlur * (exponential ? (Math.pow(2, 4 * t) - 1) / 15 : t);
    };
    const boost = Math.pow(Math.max(saturation, 0), 1 / count);
    const fade = `${toTime(duration)} ${easing}`;
    const direction = DIRECTIONS[edge];

    const steps: CSSProperties[] = [];
    for (let i = 0; i < count; i++) {
      const from = level(i / count);
      const to = level((i + 1) / count);
      // Stacked blurs add up as the root of the sum of squares, so each layer adds only the difference.
      const radius = Math.sqrt(Math.max(to * to - from * from, 0));
      const filter = [
        `blur(calc(${radius.toFixed(3)}px * var(--gradual-blur-reveal, 1)))`,
        boost !== 1 ? `saturate(calc(1 + ${(boost - 1).toFixed(4)} * var(--gradual-blur-reveal, 1)))` : "",
      ]
        .filter(Boolean)
        .join(" ");
      const mask = `linear-gradient(${direction}, transparent ${((i / count) * 100).toFixed(2)}%, #000 ${(((i + 1) / count) * 100).toFixed(2)}%)`;
      steps.push({
        position: "absolute",
        inset: 0,
        borderRadius: "inherit",
        backdropFilter: filter,
        WebkitBackdropFilter: filter,
        maskImage: mask,
        WebkitMaskImage: mask,
        opacity,
        transition: `backdrop-filter ${fade}, -webkit-backdrop-filter ${fade}`,
      });
    }

    // Smootherstep alpha ramp for the tint, so the wash has no visible start line.
    const stops = Array.from({ length: 9 }, (_, k) => {
      const u = k / 8;
      const t = shape(u);
      const alpha = t * t * t * (t * (t * 6 - 15) + 10);
      return `rgba(0, 0, 0, ${alpha.toFixed(3)}) ${(u * 100).toFixed(1)}%`;
    }).join(", ");
    const tintMask = `linear-gradient(${direction}, ${stops})`;
    const wash: CSSProperties | null =
      tint && tint !== "transparent"
        ? {
            position: "absolute",
            inset: 0,
            borderRadius: "inherit",
            background: tint,
            maskImage: tintMask,
            WebkitMaskImage: tintMask,
            opacity: "var(--gradual-blur-reveal, 1)",
            transition: `opacity ${fade}`,
          }
        : null;

    return { steps, wash };
  }, [layers, curve, strength, exponential, saturation, duration, easing, edge, opacity, tint]);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (!autoHide) {
      root.style.removeProperty("--gradual-blur-reveal");
      return;
    }
    const scroller = findScroller(root, vertical);
    if (!scroller) return;
    const start = edge === "top" || edge === "left";

    const update = () => {
      const offset = vertical ? scroller.scrollTop : scroller.scrollLeft;
      const limit = vertical
        ? scroller.scrollHeight - scroller.clientHeight
        : scroller.scrollWidth - scroller.clientWidth;
      const box = root.getBoundingClientRect();
      const reach = Math.max(vertical ? box.height : box.width, 1);
      const room = start ? offset : limit - offset;
      root.style.setProperty("--gradual-blur-reveal", clamp01(room / reach).toFixed(3));
    };

    update();
    scroller.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(update) : null;
    if (observer) {
      observer.observe(scroller);
      if (scroller.firstElementChild) observer.observe(scroller.firstElementChild);
    }
    return () => {
      scroller.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      observer?.disconnect();
    };
  }, [autoHide, edge, vertical]);

  const depth = toLength(vertical ? height : (width ?? height));
  const span = vertical && width != null ? toLength(width) : null;
  const corner = (a: Edge, b: Edge) => (!span && (edge === a || edge === b) ? "inherit" : undefined);

  const rootStyle: CSSProperties = {
    position: "absolute",
    zIndex,
    borderTopLeftRadius: corner("top", "left"),
    borderTopRightRadius: corner("top", "right"),
    borderBottomLeftRadius: corner("bottom", "left"),
    borderBottomRightRadius: corner("bottom", "right"),
    top: edge === "bottom" ? undefined : 0,
    bottom: edge === "top" ? undefined : 0,
    left: edge === "right" ? undefined : 0,
    right: edge === "left" ? undefined : 0,
    height: vertical ? depth : undefined,
    width: vertical ? (span ?? undefined) : depth,
    marginInline: span ? "auto" : undefined,
    ...style,
  };

  return (
    <div ref={rootRef} className={`pointer-events-none ${className}`.trim()} style={rootStyle} aria-hidden="true">
      {stack.steps.map((layer, index) => (
        <div key={index} style={layer} />
      ))}
      {stack.wash && <div style={stack.wash} />}
    </div>
  );
}
