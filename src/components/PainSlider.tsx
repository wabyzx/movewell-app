import { useRef, type KeyboardEvent, type PointerEvent } from "react";

/**
 * Pill slider for a 0 to 10 pain level, from pain-scale/pain-orb.html.
 * A native range input (hidden, but focusable) does the keyboard and screen reader work;
 * the pill on top handles tap and drag. value null = not chosen yet: no thumb, a "Tap or drag" hint.
 */
const THUMB_ZONE = 44; // the thumb's travel stops 22px from each end, as in the original

export function PainSlider({
  value,
  onChange,
  valueText,
  label = "Pain level, 0 to 10",
  hint = "Tap or drag",
  minLabel = "No pain",
  maxLabel = "Worst pain",
}: {
  value: number | null;
  onChange: (value: number) => void;
  valueText: string;
  label?: string;
  hint?: string;
  minLabel?: string;
  maxLabel?: string;
}) {
  const pillRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const drag = useRef<number | null>(null);

  function fromX(x: number) {
    const r = pillRef.current!.getBoundingClientRect();
    const f = Math.min(1, Math.max(0, (x - r.left - THUMB_ZONE / 2) / Math.max(1, r.width - THUMB_ZONE)));
    onChange(Math.round(f * 10));
  }
  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    if (e.button > 0) return;
    drag.current = e.pointerId;
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* ignore */ }
    fromX(e.clientX);
    inputRef.current?.focus({ preventScroll: true });
  }
  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
    if (drag.current === e.pointerId) fromX(e.clientX);
  }
  function onPointerEnd(e: PointerEvent<HTMLDivElement>) {
    if (drag.current === e.pointerId) drag.current = null;
  }
  // Before a level is chosen, the first key press picks one (the input itself sits at 5).
  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (value == null && ["ArrowRight", "ArrowUp", "ArrowLeft", "ArrowDown", " ", "Enter"].includes(e.key)) {
      e.preventDefault();
      onChange(e.key === "ArrowLeft" || e.key === "ArrowDown" ? 0 : e.key === " " || e.key === "Enter" ? 5 : 1);
    }
  }

  const shown = value ?? 0;
  return (
    <div className="flex w-full flex-col gap-8">
      <div
        ref={pillRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        className="relative h-48 w-full cursor-pointer touch-pan-y rounded-full select-none has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-4 has-[input:focus-visible]:outline-action-primary"
      >
        <div className="absolute inset-x-0 top-2 bottom-2 rounded-full bg-fill-subtle" />
        <div
          className="pointer-events-none absolute top-4 size-40 rounded-full bg-surface-card shadow-card transition-[left,opacity] duration-300 ease-out motion-reduce:transition-none"
          style={{
            left: `calc(${THUMB_ZONE / 2 - 20}px + ${shown / 10} * (100% - ${THUMB_ZONE}px))`,
            opacity: value == null ? 0 : 1,
          }}
        />
        {value == null && (
          <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-label text-text-secondary">
            {hint}
          </span>
        )}
        <input
          ref={inputRef}
          type="range"
          min={0}
          max={10}
          step={1}
          value={value ?? 5}
          onChange={(e) => onChange(Number(e.target.value))}
          onKeyDown={onKeyDown}
          aria-label={label}
          aria-valuetext={valueText}
          className="pointer-events-none absolute inset-0 m-0 size-full opacity-0"
        />
      </div>
      <div className="flex justify-between text-label text-text-secondary">
        <span>{minLabel}</span>
        <span>{maxLabel}</span>
      </div>
    </div>
  );
}
