import { ChevronLeft, Lock, Play, TrendingDown } from "lucide-react";
import { Link } from "react-router";
import heelSlides from "../../assets/heel-slides.jpg";
import { Button } from "../../components/Button";
import { ExerciseRow } from "../../components/ExerciseRow";
import { Icon } from "../../components/Icon";
import { SegmentBar } from "../../components/SegmentBar";

const TO_DO = [
  {
    href: "/patient/session-flow/preview",
    image: heelSlides,
    imagePosition: "52% 62%",
    title: "Heel slides",
    meta: "8 reps · 3 sets",
    tag: { label: "Lighter today", icon: TrendingDown, tone: "green" as const },
  },
  {
    href: "/patient/session-flow/preview",
    image: heelSlides,
    imagePosition: "40% 30%",
    title: "Calf stretch",
    meta: "30 s · 3 times",
    tag: { label: "Do last", icon: Lock, tone: "neutral" as const },
  },
];

const DONE = [
  {
    href: "/patient/session-flow/preview",
    image: heelSlides,
    imagePosition: "20% 50%",
    title: "Quad sets",
    meta: "10 reps · 5 s hold",
    done: true,
  },
  {
    href: "/patient/session-flow/preview",
    image: heelSlides,
    imagePosition: "90% 80%",
    title: "Ankle pumps",
    meta: "20 reps · 2 sets",
    done: true,
  },
];

/** Patient app, session flow screen 3: session in progress, done out of order. */
export default function SessionInProgress() {
  return (
    <main className="flex flex-1 flex-col">
      <div className="flex flex-1 flex-col overflow-y-auto">
        <div className="top flex items-center gap-4 pt-8">
          <Link
            to="/patient/session-flow"
            aria-label="Back to Today"
            className="flex size-48 items-center justify-center rounded-full active:bg-fill-subtle"
          >
            <Icon icon={ChevronLeft} size={24} className="text-text-primary" />
          </Link>
          <div className="flex flex-col">
            <h1 className="text-title text-text-primary">Knee mobility</h1>
            <p className="text-body text-text-secondary">Morning · 2 left · about 6 min</p>
          </div>
        </div>
        <div className="flex flex-col gap-16 px-16 pt-12">
          <div className="flex items-center gap-12">
            <SegmentBar done={2} total={4} />
            <span className="text-label text-text-primary">2 of 4 done</span>
          </div>

          <p className="text-label tracking-wide text-text-secondary uppercase">To do · 2</p>
          <div className="-mt-8 divide-y divide-border-divider rounded-lg border border-border-subtle bg-surface-card">
            {TO_DO.map((ex) => (
              <ExerciseRow key={ex.title} {...ex} />
            ))}
          </div>

          <p className="text-label tracking-wide text-text-secondary uppercase">Done · 2</p>
          <div className="-mt-8 divide-y divide-border-divider rounded-lg border border-border-subtle bg-surface-card">
            {DONE.map((ex) => (
              <ExerciseRow key={ex.title} {...ex} />
            ))}
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-8 border-t border-border-subtle bg-bg-screen px-16 pt-12 pb-28">
        <Button leading={<Icon icon={Play} size={18} filled className="text-text-inverse" />}>
          Continue
        </Button>
        <p className="text-center text-body-small text-text-secondary">Next up: Heel slides</p>
      </div>
    </main>
  );
}
