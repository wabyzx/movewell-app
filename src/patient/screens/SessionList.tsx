import { ChevronLeft, Lock, Play, Shuffle, TrendingDown } from "lucide-react";
import { Link } from "react-router";
import heelSlides from "../../assets/heel-slides.jpg";
import { Button } from "../../components/Button";
import { ExerciseRow } from "../../components/ExerciseRow";
import { Icon } from "../../components/Icon";
import { SegmentBar } from "../../components/SegmentBar";

export const EXERCISES = [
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
    imagePosition: "20% 50%",
    title: "Quad sets",
    meta: "10 reps · 5 s hold",
  },
  {
    href: "/patient/session-flow/preview",
    image: heelSlides,
    imagePosition: "90% 80%",
    title: "Ankle pumps",
    meta: "20 reps · 2 sets",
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

/** Shared with ExercisePreview, which shows this same list dimmed behind the sheet. */
export function SessionListBody() {
  return (
    <>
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
          <p className="text-body text-text-secondary">Morning · 4 exercises · 12 min</p>
        </div>
      </div>
      <div className="flex flex-col gap-16 px-16 pt-12">
        <div className="flex items-center gap-12">
          <SegmentBar done={0} total={4} />
          <span className="text-label text-text-primary">0 of 4 done</span>
        </div>
        <div className="flex items-center gap-10 text-body text-text-secondary">
          <Icon icon={Shuffle} size={18} className="text-action-primary" />
          <span>Any order you like. Tap one to see how it's done.</span>
        </div>
        <div className="divide-y divide-border-divider rounded-lg border border-border-subtle bg-surface-card">
          {EXERCISES.map((ex) => (
            <ExerciseRow key={ex.title} {...ex} />
          ))}
        </div>
      </div>
    </>
  );
}

/** Patient app, session flow screen 2: exercise list, any order. */
export default function SessionList() {
  return (
    <main className="flex flex-1 flex-col">
      <div className="flex flex-1 flex-col overflow-y-auto">
        <SessionListBody />
      </div>
      <div className="flex flex-col gap-8 border-t border-border-subtle bg-bg-screen px-16 pt-12 pb-28">
        <Button leading={<Icon icon={Play} size={18} filled className="text-text-inverse" />}>
          Start session
        </Button>
        <p className="text-center text-body-small text-text-secondary">Starts with Heel slides</p>
      </div>
    </main>
  );
}
