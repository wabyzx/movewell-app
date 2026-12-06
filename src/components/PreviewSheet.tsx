import { Check, Clock, Play, TrendingDown, X } from "lucide-react";
import { Button } from "./Button";
import { Icon } from "./Icon";

/** Exercise preview sheet from the session flow reference (".sheet"): opens over the session list. */
export function PreviewSheet({
  title,
  subtitle,
  image,
  imagePosition = "50% 50%",
  durationLabel,
  sets,
  reps,
  hold,
  adjustment,
  cues,
  onClose,
  ctaLabel,
}: {
  title: string;
  subtitle: string;
  image: string;
  imagePosition?: string;
  durationLabel: string;
  sets: string;
  reps: string;
  hold: string;
  adjustment?: { title: string; body: string };
  cues: string[];
  onClose: () => void;
  ctaLabel: string;
}) {
  return (
    <section
      aria-label={`${title} preview`}
      className="absolute inset-x-0 bottom-0 flex flex-col gap-16 rounded-t-lg bg-surface-card p-16 pb-24"
    >
      <span aria-hidden="true" className="h-4 w-40 self-center rounded-full bg-border-subtle" />
      <div className="flex items-start justify-between gap-12">
        <div className="flex flex-col">
          <h1 className="text-title-large text-text-primary">{title}</h1>
          <p className="text-body text-text-secondary">{subtitle}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close preview"
          className="flex size-48 shrink-0 items-center justify-center rounded-full bg-fill-subtle active:bg-border-divider"
        >
          <Icon icon={X} className="text-text-primary" />
        </button>
      </div>
      <div className="relative flex h-[196px] items-center justify-center overflow-hidden rounded-lg bg-surface-card">
        <img
          src={image}
          alt="Demo video of the exercise"
          className="absolute inset-0 size-full object-cover"
          style={{ objectPosition: imagePosition }}
        />
        <span className="relative flex size-64 items-center justify-center rounded-full bg-text-inverse/88 shadow-card">
          <Icon icon={Play} size={24} filled className="ml-2 text-text-primary" />
        </span>
        <span className="absolute bottom-8 left-8 inline-flex items-center gap-4 rounded-full bg-text-inverse/88 px-12 py-4 text-label text-text-primary">
          <Icon icon={Clock} size={16} />
          {durationLabel}
        </span>
      </div>
      <div className="grid grid-cols-3 rounded-md bg-bg-screen py-12">
        <div className="flex flex-col items-center">
          <span className="text-title-large text-text-primary">{sets}</span>
          <span className="text-body-small text-text-secondary">sets</span>
        </div>
        <div className="flex flex-col items-center border-l border-border-divider">
          <span className="text-title-large text-text-primary">{reps}</span>
          <span className="text-body-small text-text-secondary">reps</span>
        </div>
        <div className="flex flex-col items-center border-l border-border-divider">
          <span className="text-title-large text-text-primary">{hold}</span>
          <span className="text-body-small text-text-secondary">hold</span>
        </div>
      </div>
      {adjustment && (
        <div className="flex gap-12 rounded-md bg-state-now-tint p-12">
          <Icon icon={TrendingDown} className="shrink-0 text-action-primary-pressed" />
          <div className="flex flex-col">
            <b className="text-body-emphasized text-action-primary-pressed">{adjustment.title}</b>
            <span className="text-body text-text-primary">{adjustment.body}</span>
          </div>
        </div>
      )}
      <div className="flex flex-col gap-8">
        {cues.map((cue, i) => (
          <div key={i} className="flex gap-8">
            <Icon icon={Check} className="shrink-0 text-action-primary" />
            <span className="text-body text-text-primary">{cue}</span>
          </div>
        ))}
      </div>
      <Button leading={<Icon icon={Play} size={18} filled className="text-text-inverse" />}>
        {ctaLabel}
      </Button>
    </section>
  );
}
