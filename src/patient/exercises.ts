import type { LucideIcon } from "lucide-react";
import { Lock, TrendingDown } from "lucide-react";
import heelSlides from "../assets/heel-slides.jpg";

/**
 * Today's "Knee mobility" session: one place for the exercise list rows and the exercise screen.
 * Content in [brackets] is set by the physio; shown as sample values.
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

export const SESSION = { title: "Knee mobility", time: "Morning", minutes: 12 };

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
      why: "Your knee felt sore after Thursday, so it's 8 reps instead of 10. Still within the plan Vesela set.",
    },
    keyPoints: ["Keep your heel touching the bed", "Move slowly, follow the count", "[Third key point from the physio]"],
    mistakes: ["Lifting your heel off the bed", "Rushing the movement", "[Third common mistake from the physio]"],
  },
  {
    slug: "quad-sets",
    title: "Quad sets",
    image: heelSlides,
    imagePosition: "20% 50%",
    sets: 1,
    reps: 10,
    unit: "reps",
    hold: "5 s",
    meta: "10 reps · 5 s hold",
    keyPoints: ["[Key point from the physio]", "[Key point from the physio]"],
    mistakes: ["[Common mistake from the physio]"],
  },
  {
    slug: "ankle-pumps",
    title: "Ankle pumps",
    image: heelSlides,
    imagePosition: "90% 80%",
    sets: 2,
    reps: 20,
    unit: "reps",
    hold: "None",
    meta: "20 reps · 2 sets",
    keyPoints: ["[Key point from the physio]", "[Key point from the physio]"],
    mistakes: ["[Common mistake from the physio]"],
  },
  {
    slug: "calf-stretch",
    title: "Calf stretch",
    image: heelSlides,
    imagePosition: "40% 30%",
    sets: 1,
    reps: 3,
    unit: "holds",
    hold: "30 s",
    meta: "30 s · 3 times",
    tag: { label: "Do last", icon: Lock, tone: "neutral" },
    keyPoints: ["[Key point from the physio]", "[Key point from the physio]"],
    mistakes: ["[Common mistake from the physio]"],
  },
];

export function exerciseHref(slug: string) {
  return `/patient/session-flow/exercise/${slug}`;
}
