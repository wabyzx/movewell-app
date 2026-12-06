import { useLayoutEffect, useRef, useState } from "react";
import petal1 from "../assets/progress-ring/petal-1.svg";
import petal2 from "../assets/progress-ring/petal-2.svg";
import petal3 from "../assets/progress-ring/petal-3.svg";

/**
 * The organic progress line, captured from Figma's "Petal 2" layer
 * (green/now_2, node 1466:6640). Starts at 12 o'clock, goes clockwise.
 * Lives in petal-2's own 316.748 x 316.501 coordinate space so it lines up
 * with the petal-2 artwork exactly, with no extra offset math.
 */
const ARC_PATH_D =
  "M159.781 46.4958C183.604 47.6978 208.262 56.2768 228.773 71.8869C265.971 97.2519 266.129 135.397 269.166 170.111C272.479 207.98 243.13 235.988 217.548 252.536C184.491 274.507 140.31 278.373 103.388 256.163C97.7171 252.693 92.3565 248.852 87.3449 244.684";

/**
 * Progress ring from Figma "Progress ring" (node 1466:6677). The petals are
 * the fixed illustration exported from Figma. The green line is the real
 * wobbly path captured from Figma, revealed with stroke-dasharray to match
 * `percent`; the marker sits at the end of that same path via getPointAtLength.
 */
export function ProgressRing({ percent, label }: { percent: number; label: string }) {
  const clamped = Math.max(0, Math.min(100, percent));
  const pathRef = useRef<SVGPathElement>(null);
  const [marker, setMarker] = useState<{ x: number; y: number } | null>(null);

  useLayoutEffect(() => {
    const path = pathRef.current;
    if (!path) return;
    const total = path.getTotalLength();
    const point = path.getPointAtLength(total * (clamped / 100));
    setMarker({ x: point.x, y: point.y });
  }, [clamped]);

  return (
    <div className="relative size-[280px] shrink-0">
      <div className="absolute inset-[1.95%_1.09%_2.45%_2.45%]">
        <div className="absolute inset-[-9.94%_-9.85%]">
          <img src={petal1} alt="" className="block size-full max-w-none" />
        </div>
      </div>
      <div className="absolute inset-[-6.32%_-7.13%_-6.72%_-5.99%]">
        <img src={petal2} alt="" className="absolute inset-0 block size-full max-w-none" />
        <svg
          viewBox="0 0 316.748 316.501"
          className="absolute inset-0 size-full"
          fill="none"
          aria-hidden="true"
        >
          <path
            ref={pathRef}
            d={ARC_PATH_D}
            stroke="var(--color-progress-done)"
            strokeWidth={2}
            strokeLinecap="round"
            pathLength={100}
            strokeDasharray={100}
            strokeDashoffset={100 - clamped}
          />
          {marker && (
            <circle
              cx={marker.x}
              cy={marker.y}
              r={8}
              fill="var(--color-action-primary)"
              stroke="var(--color-text-inverse)"
              strokeWidth={3}
            />
          )}
        </svg>
      </div>
      <div className="absolute inset-[12.94%_12.51%_12.11%_13%]">
        <img src={petal3} alt="" className="absolute inset-0 block size-full max-w-none" />
      </div>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <p className="text-display-large text-text-primary">{clamped}%</p>
        <p className="text-body text-text-secondary">{label}</p>
      </div>
    </div>
  );
}
