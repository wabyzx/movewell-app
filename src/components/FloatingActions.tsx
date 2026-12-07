import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { GradualBlur } from "./GradualBlur";

/**
 * Bottom actions that float over the scrolling content, like the floating tab bar: no solid bar
 * or top border, and a gradual blur under the buttons so content scrolling behind them softens
 * and fades into the screen background instead of being cut off by a line.
 *
 * Put it last in the screen's <main> (which must be `relative`). It measures itself and sets
 * `--floating-actions-height` on <main>, so the scrolling area can clear it:
 * `pb-(--floating-actions-height)`. The blur fades out once the content is scrolled to the end.
 */
export function FloatingActions({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(0);

  useLayoutEffect(() => {
    const bar = ref.current;
    const main = bar?.parentElement;
    if (!bar || !main) return;
    const update = () => {
      const h = Math.ceil(bar.getBoundingClientRect().height);
      setHeight(h);
      main.style.setProperty("--floating-actions-height", `${h}px`);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(bar);
    return () => {
      observer.disconnect();
      main.style.removeProperty("--floating-actions-height");
    };
  }, []);

  return (
    <>
      {/* Reaches a little above the buttons so the softening starts before content meets them, and
          ramps up fast (ease-out, not exponential) so it is already strong behind labels at the top of
          the bar, like "Set 1 of 3". */}
      <GradualBlur
        position="bottom"
        height={height + 40}
        strength={2}
        layers={8}
        curve="ease-out"
        exponential={false}
        tint="color-mix(in srgb, var(--color-bg-screen) 70%, transparent)"
        autoHide
        zIndex={10}
      />
      <div ref={ref} className={`absolute inset-x-0 bottom-0 z-20 px-16 pt-12 pb-24 ${className}`.trim()}>
        {children}
      </div>
    </>
  );
}
