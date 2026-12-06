import petal1 from "../assets/progress-ring/petal-1.svg";
import petal2 from "../assets/progress-ring/petal-2.svg";
import petal3 from "../assets/progress-ring/petal-3.svg";

const SIZE = 280;
const CENTER = SIZE / 2;
const ARC_RADIUS = 110;
const HAIRLINE_RADIUS = 124;
const MARKER_RADIUS = 9.5;
const MARKER_HALO_RADIUS = 18;

/** 0deg = 12 o'clock, positive = clockwise. */
function pointOnCircle(angleDeg: number, radius: number) {
  const angleRad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: CENTER + radius * Math.cos(angleRad), y: CENTER + radius * Math.sin(angleRad) };
}

/** Arc path from 12 o'clock, clockwise, covering `percent` of the circle. */
function describeArc(percent: number, radius: number) {
  const clamped = Math.max(0, Math.min(100, percent));
  if (clamped <= 0) return "";
  const endAngle = clamped * 3.6;
  const start = pointOnCircle(0, radius);
  if (clamped >= 100) {
    const mid = pointOnCircle(180, radius);
    return `M ${start.x} ${start.y} A ${radius} ${radius} 0 1 1 ${mid.x} ${mid.y} A ${radius} ${radius} 0 1 1 ${start.x} ${start.y}`;
  }
  const end = pointOnCircle(endAngle, radius);
  const largeArcFlag = endAngle > 180 ? 1 : 0;
  return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${end.x} ${end.y}`;
}

/**
 * Progress ring from Figma "Progress ring" (node 1466:6677). The petals are the
 * fixed illustration exported from Figma; the arc and the marker are drawn
 * here from `percent`, starting at 12 o'clock and going clockwise.
 */
export function ProgressRing({ percent, label }: { percent: number; label: string }) {
  const marker = pointOnCircle(Math.max(0, Math.min(100, percent)) * 3.6, ARC_RADIUS);

  return (
    <div className="relative size-[280px] shrink-0">
      <div className="absolute inset-[1.95%_1.09%_2.45%_2.45%]">
        <div className="absolute inset-[-9.94%_-9.85%]">
          <img src={petal1} alt="" className="block size-full max-w-none" />
        </div>
      </div>
      <div className="absolute inset-[-6.32%_-7.13%_-6.72%_-5.99%]">
        <img src={petal2} alt="" className="absolute inset-0 block size-full max-w-none" />
      </div>
      <div className="absolute inset-[12.94%_12.51%_12.11%_13%]">
        <img src={petal3} alt="" className="absolute inset-0 block size-full max-w-none" />
      </div>
      <svg
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        className="absolute inset-0 size-full"
        aria-hidden="true"
      >
        <circle
          cx={CENTER}
          cy={CENTER}
          r={HAIRLINE_RADIUS}
          fill="none"
          stroke="var(--color-text-primary)"
          strokeOpacity={0.35}
          strokeWidth={1}
        />
        <path
          d={describeArc(percent, ARC_RADIUS)}
          fill="none"
          stroke="var(--color-progress-done)"
          strokeWidth={3.5}
          strokeLinecap="round"
        />
        <circle
          cx={marker.x}
          cy={marker.y}
          r={MARKER_HALO_RADIUS}
          fill="var(--color-action-primary)"
          fillOpacity={0.18}
        />
        <circle
          cx={marker.x}
          cy={marker.y}
          r={MARKER_RADIUS}
          fill="var(--color-action-primary)"
          stroke="var(--color-text-inverse)"
          strokeWidth={3}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <p className="text-display-large text-text-primary">{percent}%</p>
        <p className="text-body text-text-secondary">{label}</p>
      </div>
    </div>
  );
}
