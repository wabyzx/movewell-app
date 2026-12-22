import type { LucideIcon } from "lucide-react";
import { Lock, TrendingDown } from "lucide-react";
import anklePumps from "../assets/ankle-pumps.jpg";
import calfStretch from "../assets/calf-stretch.jpg";
import heelSlides from "../assets/heel-slides.jpg";
import quadSets from "../assets/quad-sets.jpg";
import shortArcQuads from "../assets/short-arc-quads.jpg";
import sitToStand from "../assets/sit-to-stand.jpg";
import straightLegRaise from "../assets/straight-leg-raise.jpg";

/**
 * Today's sessions (Knee mobility, Leg strength): one place for the exercise list rows and the exercise screen.
 * Key points and mistakes are set by the physio; these are sample values.
 */
export type Exercise = {
  slug: string;
  title: string;
  image: string;
  imagePosition: string;
  sets: number;
  reps: number;
  /** What one rep is called: "reps" for most, "holds" for stretches. */
  unit: string;
  /** Shown in the stat row's third column, e.g. "2 s" hold. */
  hold: string;
  /** Row meta in the session list, e.g. "8 reps · 3 sets". */
  meta: string;
  tag?: { label: string; icon: LucideIcon; tone: "green" | "neutral" };
  /** The AI's dose change, always within the physio's limits, always with a reason. */
  lighter?: { title: string; body: string; why: string };
  keyPoints: string[];
  mistakes: string[];
};

/** Knee mobility's exercises. The in-progress screen is a Knee mobility mock, so it uses these directly. */
export const EXERCISES: Exercise[] = [
  {
    slug: "heel-slides",
    title: "Heel slides",
    image: heelSlides,
    imagePosition: "52% 62%",
    sets: 3,
    reps: 8,
    unit: "reps",
    hold: "2 s",
    meta: "8 reps · 3 sets",
    tag: { label: "Lighter today", icon: TrendingDown, tone: "green" },
    lighter: {
      title: "This exercise is lighter today",
      body: "Vesela set the rule.",
      why: "Your knee felt sore after Thursday, so it's 8 reps instead of 10.",
    },
    keyPoints: ["Keep your heel touching the mat", "Move slowly, follow the count", "Stop where you feel a gentle stretch"],
    mistakes: ["Lifting your heel off the mat", "Rushing the movement", "Holding your breath"],
  },
  {
    slug: "quad-sets",
    title: "Quad sets",
    image: quadSets,
    imagePosition: "55% 72%",
    sets: 1,
    reps: 10,
    unit: "reps",
    hold: "5 s",
    meta: "10 reps · 5 s hold",
    keyPoints: ["Sit with your legs straight out on the mat", "Tighten the muscle on top of your thigh", "Press the back of your knee gently into the mat"],
    mistakes: ["Lifting your leg off the mat", "Holding your breath"],
  },
  {
    slug: "ankle-pumps",
    title: "Ankle pumps",
    image: anklePumps,
    imagePosition: "80% 72%",
    sets: 2,
    reps: 20,
    unit: "reps",
    hold: "None",
    meta: "20 reps · 2 sets",
    keyPoints: ["Point your toes away, then pull them back towards you", "Keep the movement smooth and steady", "Rest your calves on a rolled towel"],
    mistakes: ["Moving the whole leg instead of the ankle", "Going too fast"],
  },
  {
    slug: "calf-stretch",
    title: "Calf stretch",
    image: calfStretch,
    imagePosition: "50% 50%",
    sets: 1,
    reps: 3,
    unit: "holds",
    hold: "30 s",
    meta: "30 s · 3 times",
    tag: { label: "Do last", icon: Lock, tone: "neutral" },
    keyPoints: ["Hands on the wall, operated leg behind", "Keep your back heel on the floor", "Hold still for 30 seconds"],
    mistakes: ["Bouncing in the stretch", "Lifting your back heel"],
  },
];

/** Leg strength's exercises, sample values. */
export const LEG_STRENGTH_EXERCISES: Exercise[] = [
  {
    slug: "straight-leg-raise",
    title: "Straight leg raise",
    image: straightLegRaise,
    imagePosition: "70% 55%",
    sets: 3,
    reps: 10,
    unit: "reps",
    hold: "2 s",
    meta: "10 reps · 3 sets",
    keyPoints: [
      "Bend your other knee, foot flat on the mat",
      "Tighten your thigh, then lift the straight leg to the height of your other knee",
      "Lower it slowly",
    ],
    mistakes: ["Bending the knee as you lift", "Lifting higher than your other knee", "Arching your lower back"],
  },
  {
    slug: "short-arc-quads",
    title: "Short arc quads",
    image: shortArcQuads,
    imagePosition: "68% 62%",
    sets: 2,
    reps: 10,
    unit: "reps",
    hold: "3 s",
    meta: "10 reps · 2 sets",
    keyPoints: [
      "Lie with a rolled towel under your knee",
      "Straighten your knee to lift your heel",
      "Hold for 3 seconds, then lower slowly",
    ],
    mistakes: ["Lifting your thigh off the towel", "Dropping your heel quickly"],
  },
  {
    slug: "sit-to-stand",
    title: "Sit to stand",
    image: sitToStand,
    imagePosition: "48% 45%",
    sets: 2,
    reps: 8,
    unit: "reps",
    hold: "None",
    meta: "8 reps · 2 sets",
    keyPoints: [
      "Sit on a firm chair, feet hip-width apart",
      "Lean forward a little, then stand up",
      "Sit back down slowly, with control",
    ],
    mistakes: ["Letting your knees fall inwards", "Dropping into the chair"],
  },
];

/** Today's morning sessions. Each has its own exercise list at sessionHref(id). */
export const SESSIONS = {
  "knee-mobility": { id: "knee-mobility", title: "Knee mobility", time: "Morning", minutes: 12, exercises: EXERCISES },
  "leg-strength": {
    id: "leg-strength",
    title: "Leg strength",
    time: "Morning",
    minutes: 13,
    exercises: LEG_STRENGTH_EXERCISES,
  },
} as const;

export type SessionId = keyof typeof SESSIONS;
export type Session = (typeof SESSIONS)[SessionId];

export function getSession(id: string | null | undefined): Session | undefined {
  return id && id in SESSIONS ? SESSIONS[id as SessionId] : undefined;
}

/** The session an exercise belongs to, and its place in that session. */
export function findExercise(slug: string | null | undefined) {
  for (const session of Object.values(SESSIONS)) {
    const index = session.exercises.findIndex((ex) => ex.slug === slug);
    if (index >= 0) return { session, index, ex: session.exercises[index] };
  }
  return undefined;
}

export function sessionHref(id: SessionId) {
  return `/patient/session-flow/list/${id}`;
}

export function exerciseHref(slug: string) {
  return `/patient/session-flow/exercise/${slug}`;
}

/** The check-in after a session: pain, then how hard it was. */
export function checkInHref(id: SessionId) {
  return `/patient/session-flow/check-in/${id}`;
}
