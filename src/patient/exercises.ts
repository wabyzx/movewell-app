import type { LucideIcon } from "lucide-react";
import { Lock, TrendingDown } from "lucide-react";
import heelSlides from "../assets/heel-slides.jpg";

/**
 * Today's "Knee mobility" session: one place for the exercise list rows and the exercise screen.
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
      why: "Your knee felt sore after Thursday, so it's 8 reps instead of 10.",
    },
    keyPoints: ["Keep your heel touching the bed", "Move slowly, follow the count", "Stop where you feel a gentle stretch"],
    mistakes: ["Lifting your heel off the bed", "Rushing the movement", "Holding your breath"],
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
    keyPoints: ["Lie with your leg straight on the bed", "Tighten the muscle on top of your thigh", "Press the back of your knee gently into the bed"],
    mistakes: ["Lifting your leg off the bed", "Holding your breath"],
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
    keyPoints: ["Point your toes away, then pull them back towards you", "Keep the movement smooth and steady", "Let your leg rest on the bed"],
    mistakes: ["Moving the whole leg instead of the ankle", "Going too fast"],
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
    keyPoints: ["Hands on the wall, operated leg behind", "Keep your back heel on the floor", "Hold still for 30 seconds"],
    mistakes: ["Bouncing in the stretch", "Lifting your back heel"],
  },
];

export function exerciseHref(slug: string) {
  return `/patient/session-flow/exercise/${slug}`;
}
