import { Check, Flag } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import relief from "../../assets/progress-map/relief.webp";
import { Icon } from "../../components/Icon";
import { CURRENT_STEP, MILESTONES, START, type Milestone, type Step } from "./recovery";

/** The land, in design px. It is wider than the phone on purpose: the path wanders off sideways. */
export const MAP_W = 920;
export const MAP_H = 2000;
/** The slice the phone shows (390 wide) when it opens on the current milestone starts here. */
export const HOME_X = 170;
export const VIEW_W = 390;

type Point = [number, number];
type Side = "left" | "right";

/** Which side of its marker a name sits on, where the path leaves room. */
const SIDE: Record<string, Side> = {
  thigh: "left",
  straighten: "right",
  lift: "right",
  stand: "left",
  "one-crutch": "right",
  walk: "left",
  stairs: "right",
  walks: "right",
};

/** Bends on the way to each stop, so the path wanders like a real trail instead of zigzagging. */
const BENDS: Record<string, Point[]> = {
  thigh: [[232, 1610], [292, 1546], [372, 1508], [462, 1516], [516, 1476]],
  straighten: [[522, 1398], [446, 1378], [352, 1386], [286, 1370]],
  lift: [[226, 1300], [196, 1254], [212, 1208]],
  stand: [[300, 1284], [382, 1296], [474, 1284], [530, 1238], [528, 1186]],
  "one-crutch": [[452, 1118], [372, 1112], [296, 1126], [220, 1134], [190, 1100]],
  walk: [[204, 1030], [218, 976], [272, 944], [352, 938], [432, 930]],
  stairs: [[556, 966], [622, 990], [690, 954], [716, 884], [672, 832], [602, 836], [566, 784], [590, 724]],
  walks: [[668, 612], [604, 552], [506, 574], [424, 526], [352, 566], [262, 548], [226, 480], [292, 420], [262, 348]],
};

/** A smooth line through every point (Catmull-Rom). */
function trail(points: Point[]) {
  return points
    .map(([x, y], i) => {
      if (i === 0) return `M${x} ${y}`;
      const a = points[i - 2] ?? points[i - 1];
      const b = points[i - 1];
      const d = points[i + 1] ?? points[i];
      const n = (v: number) => v.toFixed(1);
      return `C${n(b[0] + (x - a[0]) / 6)} ${n(b[1] + (y - a[1]) / 6)} ${n(x - (d[0] - b[0]) / 6)} ${n(y - (d[1] - b[1]) / 6)} ${x} ${y}`;
    })
    .join("");
}

const first = MILESTONES[0];
const now = first.steps.indexOf(CURRENT_STEP);
const leg = (s: Step | Milestone): Point[] => [...(BENDS[s.id] ?? []), s.at];
const WALKED = trail([START.at, ...first.steps.slice(0, now + 1).flatMap(leg)]);
const AHEAD = trail([CURRENT_STEP.at, ...first.steps.slice(now + 1).flatMap(leg), ...MILESTONES.flatMap(leg)]);

/**
 * The recovery path on a relief map: the same trail as the milestone card on the welcome screen
 * (done node with a check, ring with a halo for now, dotted line ahead, flag at the end), and the same
 * contour lines as its background. The stretch she's on fits one phone screen, so nobody has to
 * explore to find it; the next milestones lie further up and off to the sides, to pan to.
 *
 * It scales with the screen width; stops are real buttons, so they work with a screen reader too.
 * Everything on it is also a plain list in the sheet, for anyone who prefers that.
 */
export function RecoveryMap({
  selected,
  onSelect,
}: {
  selected?: string;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="relative select-none" style={{ width: `${(MAP_W / VIEW_W) * 100}%`, aspectRatio: `${MAP_W} / ${MAP_H}` }}>
      <img src={relief} alt="" draggable={false} className="absolute inset-0 size-full max-w-none select-none" />
      <svg viewBox={`0 0 ${MAP_W} ${MAP_H}`} fill="none" aria-hidden="true" className="absolute inset-0 size-full">
        <path d={AHEAD} stroke="var(--color-deep-green-300)" strokeWidth={3} strokeLinecap="round" strokeDasharray="0.1 9" />
        {/* Walked so far: drawn on when the screen opens, like the trail on the welcome card. */}
        <path
          d={WALKED}
          pathLength={1}
          strokeDasharray={1}
          className="animate-walk motion-reduce:animate-none"
          stroke="var(--color-dial-green-300)"
          strokeOpacity={0.22}
          strokeWidth={14}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d={WALKED}
          pathLength={1}
          strokeDasharray={1}
          className="animate-walk motion-reduce:animate-none"
          stroke="var(--color-dial-green-300)"
          strokeWidth={5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      <div className="absolute" style={place(START.at)}>
        <span className="absolute size-12 -translate-1/2 rounded-full bg-dial-green-300 ring-4 ring-deep-green-900" />
        <span className="absolute left-16 w-max -translate-y-1/2">
          <Words>
            <span className="text-body-small">{START.label}</span>
          </Words>
        </span>
      </div>

      {first.steps.map((s) => (
        <StepStop key={s.id} step={s} selected={selected === s.id} onSelect={onSelect} />
      ))}
      {MILESTONES.map((m) => (
        <MilestoneStop key={m.id} milestone={m} selected={selected === m.id} onSelect={onSelect} />
      ))}
    </div>
  );
}

const place = ([x, y]: Point): CSSProperties => ({ left: `${(x / MAP_W) * 100}%`, top: `${(y / MAP_H) * 100}%` });
/** Marker and name together, the marker's middle on the path. */
const beside = (id: string) =>
  SIDE[id] === "left" ? "translate-x-[calc(-100%+28px)] flex-row-reverse text-right" : "-translate-x-28 text-left";

/** Map lettering, up to two lines: the path keeps clear of that much room beside every stop. A soft edge in the land's colour keeps the words clear of the contour lines. */
function Words({ wide, children }: { wide?: boolean; children: ReactNode }) {
  return (
    <span className={`${wide ? "max-w-[216px]" : "max-w-[180px]"} flex flex-col text-text-inverse [text-shadow:0_0_4px_var(--color-deep-green-900),0_0_8px_var(--color-deep-green-900)]`}>
      {children}
    </span>
  );
}

const STATE_WORD = { done: "reached", now: "you are here", upcoming: "ahead" } as const;

function StepStop({
  step,
  selected,
  onSelect,
}: {
  step: Step;
  selected: boolean;
  onSelect: (id: string) => void;
}) {
  const isNow = step === CURRENT_STEP;
  return (
    <button
      type="button"
      data-stop={step.id}
      aria-label={`${step.title}, ${STATE_WORD[step.state]}`}
      aria-pressed={selected}
      onClick={() => onSelect(step.id)}
      className={`absolute flex min-h-56 w-max -translate-y-1/2 items-center active:opacity-80 ${
        isNow ? "gap-8" : step.state === "done" ? "gap-4" : ""
      } ${beside(step.id)}`}
      style={place(step.at)}
    >
      <span className="relative flex size-56 shrink-0 items-center justify-center">
        {isNow && (
          <span aria-hidden="true" className="absolute size-48 animate-here rounded-full bg-state-now motion-reduce:animate-none" />
        )}
        {step.state === "done" ? (
          <span className="relative flex size-32 items-center justify-center rounded-full bg-dial-green-300 text-deep-green-900">
            <Icon icon={Check} size={18} />
          </span>
        ) : isNow ? (
          <span className="relative size-32 rounded-full border-[7px] border-surface-emphasis bg-surface-card" />
        ) : (
          <span className={`relative rounded-full bg-surface-card ring-4 ring-deep-green-900/60 ${selected ? "size-24" : "size-16"}`} />
        )}
        {selected && !isNow && <span aria-hidden="true" className="absolute size-48 rounded-full border-2 border-dial-green-300" />}
      </span>
      {isNow ? (
        <span className="flex max-w-[204px] flex-col rounded-md bg-surface-card px-12 py-8 shadow-card">
          <span className="text-label text-action-primary-pressed">You are here</span>
          <span className="text-body-emphasized text-text-primary">{step.title}</span>
        </span>
      ) : (
        <Words>
          <span className={step.state === "done" ? "text-body-emphasized" : "text-body"}>{step.title}</span>
        </Words>
      )}
    </button>
  );
}

function MilestoneStop({
  milestone: m,
  selected,
  onSelect,
}: {
  milestone: Milestone;
  selected: boolean;
  onSelect: (id: string) => void;
}) {
  return (
    <button
      type="button"
      data-stop={m.id}
      aria-label={`${m.order}: ${m.title}`}
      aria-pressed={selected}
      onClick={() => onSelect(m.id)}
      className={`absolute flex w-max -translate-y-1/2 items-center gap-12 active:opacity-80 ${beside(m.id)}`}
      style={place(m.at)}
    >
      <span
        className={`flex size-56 shrink-0 items-center justify-center rounded-full bg-surface-card text-progress-done ${
          selected ? "ring-4 ring-dial-green-300" : ""
        }`}
      >
        <Icon icon={Flag} filled />
      </span>
      <Words wide>
        <span className="text-body-small">{m.order}</span>
        <span className="text-subtitle">{m.title}</span>
      </Words>
    </button>
  );
}
