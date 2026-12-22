import { ArrowUp } from "lucide-react";
import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type Ref,
} from "react";
import { Icon } from "../../components/Icon";
import { HOME_X, RecoveryMap, VIEW_W } from "./RecoveryMap";
import { CURRENT_MILESTONE, CURRENT_STEP, type Stop } from "./recovery";

/** Covered by the title, and by the status bar in the desktop phone frame, which the map runs up under. */
const HEADER = 112;

export type MapHandle = { show: (stop: Stop, options?: { bottom?: number; at?: number; smooth?: boolean; height?: number }) => void };

/**
 * The recovery map in a window: moves in any direction (or stays still with `still`), brings a stop into
 * the part that isn't covered, and offers "Back to now" once she has moved away. Fills its parent, which
 * must be `relative`. In the desktop phone frame it runs up under the status bar.
 */
export function MapView({
  ref,
  start = CURRENT_STEP,
  startAt = 0.74,
  bottom = 0,
  still = false,
  selected,
  onSelect,
  onLand,
  onNow,
}: {
  ref?: Ref<MapHandle>;
  /** Where it opens, and how low in the visible part (0 top, 1 bottom). */
  start?: Stop;
  startAt?: number;
  /** Px covered at the bottom by whatever floats over it. `height` in show() is the window's size once it has grown. */
  bottom?: number;
  still?: boolean;
  selected?: string;
  onSelect: (id: string) => void;
  /** A tap on the land itself, between the stops. */
  onLand?: () => void;
  /** Shows "Back to now" when set. */
  onNow?: () => void;
}) {
  const mapRef = useRef<HTMLDivElement>(null);
  const [away, setAway] = useState<number | null>(null);

  const show = useCallback<MapHandle["show"]>(
    (stop, o = {}) => {
      const map = mapRef.current;
      if (!map) return;
      const scale = map.clientWidth / VIEW_W;
      const visible = (o.height ?? map.clientHeight) - (o.bottom ?? bottom) - HEADER;
      // The stretch she's on always shows in the same frame.
      const home = stop === CURRENT_MILESTONE || stop.kind === "step";
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      map.scrollTo({
        left: (home ? HOME_X : stop.at[0] - 90) * scale,
        top: stop.at[1] * scale - HEADER - visible * (o.at ?? 0.5),
        behavior: o.smooth && !reduce ? "smooth" : "auto",
      });
    },
    [bottom],
  );
  useImperativeHandle(ref, () => ({ show }), [show]);
  // Where it opens. Only once: later moves come from taps.
  useLayoutEffect(() => show(start, { at: startAt }), []);

  const update = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    const scale = map.clientWidth / VIEW_W;
    const x = CURRENT_STEP.at[0] * scale - map.scrollLeft;
    const y = CURRENT_STEP.at[1] * scale - map.scrollTop;
    const end = map.clientHeight - bottom;
    if (x > 0 && x < map.clientWidth && y > HEADER - 16 && y < end) return setAway(null);
    const angle = Math.atan2(x - map.clientWidth / 2, (HEADER + end) / 2 - y);
    setAway(Math.round(((angle * 180) / Math.PI) / 45) * 45);
  }, [bottom]);
  // Also when the window itself grows or shrinks, not only when the map moves in it.
  useEffect(() => {
    update();
    const observer = new ResizeObserver(update);
    if (mapRef.current) observer.observe(mapRef.current);
    return () => observer.disconnect();
  }, [update]);

  /** On a laptop the map can be dragged with the mouse, like any map. Touch moves it natively. */
  const dragged = useRef(false);
  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    dragged.current = false;
    if (still || e.pointerType !== "mouse" || e.button !== 0) return;
    const map = e.currentTarget;
    const { scrollLeft, scrollTop } = map;
    const { clientX, clientY } = e;
    const move = (ev: PointerEvent) => {
      const dx = clientX - ev.clientX;
      const dy = clientY - ev.clientY;
      if (Math.hypot(dx, dy) > 4) dragged.current = true;
      if (dragged.current) map.scrollTo(scrollLeft + dx, scrollTop + dy);
    };
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  return (
    <>
      <div
        ref={mapRef}
        onScroll={update}
        onPointerDown={onPointerDown}
        onClickCapture={(e) => {
          if (dragged.current) e.stopPropagation();
        }}
        onClick={(e) => {
          if (onLand && !(e.target as HTMLElement).closest("button")) onLand();
        }}
        className={`absolute inset-0 bg-deep-green-900 min-[600px]:-top-44 ${
          still ? "overflow-hidden min-[600px]:cursor-pointer" : "overflow-auto overscroll-contain min-[600px]:cursor-grab"
        }`}
      >
        <RecoveryMap selected={selected} onSelect={onSelect} />
      </div>
      {/* The land softens and fades out behind the title and the status bar, so map words never show through. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-linear-to-b from-deep-green-900 via-deep-green-900/80 to-transparent backdrop-blur-md [mask-image:linear-gradient(to_bottom,black_70%,transparent)] min-[600px]:-top-44 min-[600px]:h-[116px]"
      />
      {onNow && away !== null && (
        <button
          type="button"
          onClick={onNow}
          className="absolute right-16 z-10 flex h-48 items-center gap-8 rounded-full bg-surface-card px-16 text-button text-text-primary shadow-card active:bg-state-now-tint"
          style={{ bottom: bottom + 16 }}
        >
          <span className="flex" style={{ transform: `rotate(${away}deg)` }}>
            <Icon icon={ArrowUp} size={18} />
          </span>
          Back to now
        </button>
      )}
    </>
  );
}
