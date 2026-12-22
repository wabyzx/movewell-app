import type { DayState } from "../../components/WeekCard";
import { SESSIONS } from "../exercises";

/**
 * Copy rule for everything here: a title says what she can do, in up to four words. Nothing explains it;
 * under it is only what she needs to know: when Vesela checks it, or a safety line. Bulgarian runs longer, so the map keeps room for two lines at every stop.
 *
 * Iva's recovery path for the Progress screen: one place for milestones, steps and measurements.
 *
 * Who writes what: each milestone is a phase goal the physio sets in clinical words (`clinical`, from
 * the Phases screen). AI drafts the friendly wording (`title`), Vesela checks it, and only then
 * does the patient see it. `clinical` is never shown in the patient app. Only Vesela marks a step or a
 * milestone as reached; the app never does it on its own. For her that's one tap at the visit and nothing
 * to write: the dates and lines below come from the tap and from her calendar. Sample values.
 */
export type StepState = "done" | "now" | "upcoming";

export type Step = {
  kind: "step";
  id: string;
  title: string;
  clinical: string;
  state: StepState;
  /** Slugs from exercises.ts: what the patient already does that leads here. */
  exercises: string[];
  /** When and how Vesela confirmed it (done), or will check it (now, upcoming). */
  check: string;
  /** Place on the map, in the relief's 920 x 2000 px. */
  at: [number, number];
};

export type Milestone = {
  kind: "milestone";
  id: string;
  order: string;
  title: string;
  clinical: string;
  /** The physio's plan. Never shown to the patient: a date is something you can fall behind. */
  weeks: string;
  state: StepState;
  /** Said wherever the title could be read as "do it now". */
  safety?: string;
  steps: Step[];
  at: [number, number];
};

export const START = { label: "You started", at: [290, 1630] as [number, number] };

export const MILESTONES: Milestone[] = [
  {
    kind: "milestone",
    id: "walk",
    order: "1st milestone",
    title: "Walk without crutches",
    clinical:
      "Achieve 0° passive knee extension (full straight leg), active quad contraction (superior patellar glide).",
    weeks: "Weeks 1 to 8",
    state: "now",
    safety: "Use crutches until Vesela says so",
    at: [492, 992],
    steps: [
      {
        kind: "step",
        id: "thigh",
        title: "Wake up your thigh",
        clinical: "Active quad contraction with superior patellar glide",
        state: "done",
        exercises: ["quad-sets", "ankle-pumps"],
        check: "Reached 14 October",
        at: [482, 1426],
      },
      {
        kind: "step",
        id: "straighten",
        title: "Straighten your knee",
        clinical: "0° passive knee extension",
        state: "now",
        exercises: ["quad-sets", "calf-stretch"],
        check: "Vesela checks this on 21 October",
        at: [270, 1332],
      },
      {
        kind: "step",
        id: "lift",
        title: "Lift your leg",
        clinical: "Straight leg raise without lag",
        state: "upcoming",
        exercises: ["straight-leg-raise", "short-arc-quads"],
        check: "Vesela tells you when you're ready",
        at: [262, 1236],
      },
      {
        kind: "step",
        id: "stand",
        title: "Stand on both legs",
        clinical: "Symmetrical weight bearing in standing",
        state: "upcoming",
        exercises: ["sit-to-stand"],
        check: "Vesela tells you when you're ready",
        at: [492, 1156],
      },
      {
        kind: "step",
        id: "one-crutch",
        title: "Walk with one crutch",
        clinical: "Normal gait pattern with one crutch",
        state: "upcoming",
        exercises: ["sit-to-stand", "calf-stretch"],
        check: "Vesela tells you when you're ready",
        at: [232, 1076],
      },
    ],
  },
  {
    kind: "milestone",
    id: "stairs",
    order: "2nd milestone",
    title: "Climb stairs",
    clinical: "Neuromuscular control and strength",
    weeks: "Weeks 9 to 16",
    state: "upcoming",
    steps: [],
    at: [640, 680],
  },
  {
    kind: "milestone",
    id: "walks",
    order: "3rd milestone",
    title: "Take long walks",
    clinical: "Back to normal",
    weeks: "Weeks 17 to 25",
    state: "upcoming",
    steps: [],
    at: [180, 290],
  },
];

export type Stop = Step | Milestone;

export const CURRENT_MILESTONE = MILESTONES[0];
export const CURRENT_STEP = CURRENT_MILESTONE.steps.find((s) => s.state === "now")!;

export function findStop(id: string | null | undefined): Stop | undefined {
  return MILESTONES.flatMap((m): Stop[] => [m, ...m.steps]).find((s) => s.id === id);
}

/**
 * Same 33% as the welcome card: steps reached, plus how far the current one is, out of all steps.
 * The current one counts the best measurement so far, so the number can stand still but never drops.
 */
const BEST_SO_FAR = 0.64;
export const PERCENT = (() => {
  const { steps } = CURRENT_MILESTONE;
  const reached = steps.filter((s) => s.state === "done").length;
  return Math.round(((reached + BEST_SO_FAR) / steps.length) * 100);
})();

/**
 * What she told the app, as it asks today:
 * - Quick check before a session: "Fine, ready to go" is "fine", "A bit sore, like usual" is "sore".
 * - The pain screen, from "More pain than usual", from "It hurts" during an exercise and from the check-in after a session: a number, 0 to 10.
 */
export type Felt = "fine" | "sore" | number;

/**
 * Both kinds of answer on the graph's four levels, 0 (top, easiest) to 3. Only for drawing the line: an
 * answer in words is never turned into a number, and Vesela's side keeps every answer as it was given.
 */
export function level(felt: Felt) {
  if (felt === "fine") return 0;
  if (felt === "sore") return 1;
  return felt === 0 ? 0 : felt <= 3 ? 1 : felt <= 6 ? 2 : 3;
}
export const LEVELS = 4;

/** Her answer in words: "Fine, ready to go" shows as Normal, the rest as she said it or the pain screen's name for the number. */
export function feltWord(felt: Felt) {
  if (felt === "fine") return "Normal";
  if (felt === "sore") return "A bit sore";
  return felt === 0 ? "No pain" : felt <= 3 ? "Mild pain" : felt <= 6 ? "Moderate pain" : "Severe pain";
}

/** A day can have several answers (morning, evening, "It hurts"). The hardest one is the day's, never an average. */
function hardest(answers: Felt[]) {
  return answers.reduce((a, b) => (level(b) > level(a) ? b : a));
}

/**
 * The week: the same seven days as the week card on Today, plus how the knee felt on each day she answered.
 *
 * The rules that keep it kind on a bad week, without hiding anything:
 * - Reached steps stay reached and the percent never drops.
 * - A missed day looks exactly like a rest day. Only Vesela's side knows it was missed.
 * - A harder week isn't judged or named. It adds one thing: writing to Vesela, one tap away.
 * - Only for pain within the limits Vesela set. Past them it's the "Something feels wrong" flow.
 */
export type WeekDay = { label: string; name: string; state: DayState; felt?: Felt };
export type Week = { week: number; write?: boolean; days: WeekDay[] };

const NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
/** One entry per day: a list is a day done (that day's answers), otherwise the day's state. "missed" shows as rest. */
function days(...entries: (Felt[] | Exclude<DayState, "done"> | "missed")[]): WeekDay[] {
  return entries.map((e, i) => {
    const state = Array.isArray(e) ? "done" : e === "missed" ? "rest" : e;
    return {
      name: NAMES[i],
      label: state === "rest" ? "Rest" : NAMES[i].slice(0, 3),
      state,
      felt: Array.isArray(e) ? hardest(e) : undefined,
    };
  });
}

export const WEEKS: Record<"good" | "hard", Week[]> = {
  good: [
    { week: 1, days: days(["sore", 4], ["sore", 5], "rest", ["sore", "sore"], "missed", ["sore", 4], "rest") },
    { week: 2, days: days(["sore", 4], ["fine", "fine"], "rest", ["sore", "fine"], "today", "upcoming", "rest") },
  ],
  hard: [
    { week: 1, days: days(["sore", 4], ["sore", "sore"], "rest", ["sore", "fine"], ["fine", "fine"], ["fine", "fine"], "rest") },
    { week: 2, write: true, days: days(["sore", "sore"], ["sore", 6], "rest", "missed", "today", "upcoming", "rest") },
  ],
};

/**
 * Sessions done: every session on a day done (Knee mobility and Leg strength, so two a day), counted from the start
 * of this milestone. Missed ones aren't counted anywhere on the patient's side.
 */
export const SINCE = "5 October";
export function sessionCount(weeks: Week[]) {
  const aDay = Object.keys(SESSIONS).length;
  const days = weeks.flatMap((w) => w.days);
  return {
    done: days.filter((d) => d.state === "done").length * aDay,
    today: days.some((d) => d.state === "today") ? aDay : 0,
  };
}

/**
 * Exercise progress: what she did in her first session of an exercise, and the most since. One measure per
 * exercise, the one that grew: the reps she confirms after a set, or the seconds she holds. Sample values, the
 * bests are today's plan in exercises.ts.
 */
export type Gain = { slug: string; first: number; best: number; unit: "reps" | "s" };
export const EXERCISE_PROGRESS: Gain[] = [
  { slug: "straight-leg-raise", first: 4, best: 10, unit: "reps" },
  { slug: "ankle-pumps", first: 10, best: 20, unit: "reps" },
  { slug: "calf-stretch", first: 10, best: 30, unit: "s" },
];

/**
 * Changes to the plan: how much of one exercise she was asked to do, and why it changed. The app adjusts it
 * inside the limits Vesela set, from what she answered the day before (the same days as WEEKS). Sample values;
 * today's amount is the one in exercises.ts.
 */
export type PlanHistory = { slug: string; unit: "reps" | "s"; steps: { date: string; amount: number; why: string }[] };
export const PLAN_CHANGES: Record<"good" | "hard", PlanHistory> = {
  good: {
    slug: "heel-slides",
    unit: "reps",
    steps: [
      { date: "5 Oct", amount: 6, why: "Your first session" },
      { date: "10 Oct", amount: 8, why: "Thursday felt easier" },
      { date: "15 Oct", amount: 10, why: "Tuesday felt normal" },
      { date: "Today", amount: 8, why: "Sore after Thursday" },
    ],
  },
  hard: {
    slug: "heel-slides",
    unit: "reps",
    steps: [
      { date: "5 Oct", amount: 6, why: "Your first session" },
      { date: "8 Oct", amount: 8, why: "Tuesday felt easier" },
      { date: "10 Oct", amount: 10, why: "Friday felt normal" },
      { date: "Today", amount: 8, why: "It hurt on Tuesday" },
    ],
  },
};
