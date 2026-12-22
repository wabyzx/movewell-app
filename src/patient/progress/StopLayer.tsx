import { ChevronDown } from "lucide-react";
import { useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState, type Ref } from "react";
import { useSearchParams } from "react-router";
import { Button } from "../../components/Button";
import { FloatingActions } from "../../components/FloatingActions";
import { Icon } from "../../components/Icon";
import { findStop, type Stop } from "./recovery";
import { StopDetail } from "./StopDetail";

/** The way to the main screen, the same words everywhere. */
export const HOME_LABEL = "Back to your progress";

/** The strip of path that stays visible above an open stop (px from the top of <main>). */
export const STRIP = 216;
const MS = 480;
/** Lets the chevron in the top bar leave the same way as the button at the bottom. */
export type StopHandle = { home: () => void };
type Box = { top: number; left: number; right: number; bottom: number };

/** The open stop lives in the address (?stop=), so back from an exercise lands on it again. */
export function useStop() {
  const [params, setParams] = useSearchParams();
  const stop = findStop(params.get("stop"));
  const setStop = useCallback(
    (id: string | null) =>
      setParams(
        (p) => {
          const q = new URLSearchParams(p);
          if (id) q.set("stop", id);
          else q.delete("stop");
          return q;
        },
        { replace: true },
      ),
    [setParams],
  );
  return [stop, setStop] as const;
}

/**
 * A step or a milestone, opened over the path. It isn't a new page: it grows out of what was tapped (the
 * spot on the path, or the milestone's row) and Minimize puts it back there. Going from a step to its milestone swaps
 * what's inside instead of stacking another layer. A tap on the strip of path above minimizes it too.
 *
 * However deep she clicked, the button at the bottom leads to the main screen in one tap, in words
 * (HOME_LABEL). It sits in the same place wherever she isn't on the main screen.
 *
 * `origin` finds the spot it shrinks into (and grows from), measured when it moves. `from` is what was tapped,
 * when that was something else. `still`: already open when the screen appears, so it's just there.
 */
export function StopLayer({
  ref: handle,
  stop,
  origin,
  from,
  still = false,
  onSelect,
  onMinimize,
  onHome,
}: {
  ref?: Ref<StopHandle>;
  stop: Stop;
  from?: Element | null;
  still?: boolean;
  origin: (id: string) => Element | null | undefined;
  onSelect: (id: string) => void;
  onMinimize: () => void;
  onHome: () => void;
}) {
  const ref = useRef<HTMLElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const content = useRef<HTMLDivElement>(null);
  /** null: full size. A box: the size of what it came from. */
  const [box, setBox] = useState<Box | null>(null);
  const [closing, setClosing] = useState(false);
  const reduce = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const boxOf = (element: Element | null | undefined): Box | null => {
    const main = ref.current?.parentElement?.getBoundingClientRect();
    const el = element?.getBoundingClientRect();
    return main && el
      ? { top: el.top - main.top, left: el.left - main.left, right: main.right - el.right, bottom: main.bottom - el.bottom }
      : null;
  };

  useLayoutEffect(() => {
    const start = still || reduce() ? null : boxOf(from ?? origin(stop.id));
    if (start) {
      setBox(start);
      const frame = requestAnimationFrame(() => requestAnimationFrame(() => setBox(null)));
      return () => cancelAnimationFrame(frame);
    }
  }, []);
  useEffect(() => {
    button.current?.focus({ preventScroll: true });
  }, []);

  const leave = (then: () => void) => {
    const to = reduce() ? null : boxOf(origin(stop.id));
    if (!to) return then();
    setClosing(true);
    setBox(to);
    window.setTimeout(then, MS - 60);
  };
  const minimize = () => leave(onMinimize);
  const goHome = () => leave(onHome);
  useImperativeHandle(handle, () => ({ home: goHome }));
  useEffect(() => {
    const key = (e: KeyboardEvent) => e.key === "Escape" && minimize();
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });

  // Pulling down from the top of its content puts it away too, as the arrow suggests.
  const pull = useRef<number | null>(null);

  // Another stop in the same layer starts at its top.
  useEffect(() => {
    if (content.current) content.current.scrollTop = 0;
  }, [stop.id]);

  const small = box !== null;
  return (
    <>
      <button type="button" aria-label="Show the path" tabIndex={-1} onClick={minimize} className="absolute inset-x-0 top-0 z-30" style={{ height: STRIP }} />
      <section
        ref={ref}
        role="dialog"
        aria-label={stop.title}
        className={`absolute z-30 overflow-hidden bg-surface-card shadow-card transition-[top,left,right,bottom,border-radius,opacity] ease-out-expo motion-reduce:transition-none ${closing ? "opacity-0" : ""}`}
        style={{
          ...(box ?? { top: STRIP, left: 0, right: 0, bottom: 0 }),
          borderRadius: small ? 28 : "16px 16px 0 0",
          transitionDuration: `${MS}ms, ${MS}ms, ${MS}ms, ${MS}ms, ${MS}ms, 160ms`,
          transitionDelay: closing ? `0ms, 0ms, 0ms, 0ms, 0ms, ${MS - 220}ms` : "0ms",
        }}
      >
        <div className={`relative flex h-full flex-col transition-opacity duration-200 motion-reduce:transition-none ${small ? "opacity-0" : "opacity-100 delay-150"}`}>
          <div
            ref={content}
            onTouchStart={(e) => (pull.current = e.currentTarget.scrollTop <= 0 ? e.touches[0].clientY : null)}
            onTouchMove={(e) => {
              if (pull.current !== null && e.touches[0].clientY - pull.current > 72) {
                pull.current = null;
                minimize();
              }
            }}
            className="flex-1 overflow-y-auto overscroll-contain pt-20 pb-(--floating-actions-height)"
          >
            <StopDetail key={stop.id} stop={stop} onSelect={onSelect} />
          </div>
          <button
            ref={button}
            type="button"
            aria-label="Minimize"
            onClick={minimize}
            className="absolute top-12 right-12 flex size-48 items-center justify-center rounded-full bg-bg-screen text-text-primary active:bg-border-divider"
          >
            <Icon icon={ChevronDown} />
          </button>
          <FloatingActions>
            <Button variant="secondary" onClick={goHome}>
              {HOME_LABEL}
            </Button>
          </FloatingActions>
        </div>
      </section>
    </>
  );
}
