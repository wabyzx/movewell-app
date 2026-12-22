import { ChevronLeft, ChevronRight, Flag } from "lucide-react";
import { Icon } from "../../components/Icon";
import { CURRENT_MILESTONE, PERCENT, type Milestone } from "./recovery";

/**
 * Top bar over the map (or on the light page further down). The chevron is always there and goes one level
 * up: from "Your path" to "Your progress", from "Your progress" to Today. `backLabel` names where it goes.
 */
export function TopBar({ title, backLabel, onBack, light = false }: { title: string; backLabel: string; onBack: () => void; light?: boolean }) {
  return (
    <header className={`relative z-10 flex h-48 shrink-0 items-center px-8 ${light ? "text-text-primary" : "pointer-events-none text-text-inverse"}`}>
      <button
        type="button"
        aria-label={backLabel}
        onClick={onBack}
        className={`pointer-events-auto flex size-48 items-center justify-center rounded-full ${light ? "active:bg-fill-subtle" : "active:bg-surface-card/15"}`}
      >
        <Icon icon={ChevronLeft} />
      </button>
      <h1 className="text-title-large">{title}</h1>
    </header>
  );
}

/**
 * The way into a milestone, the whole row is the tap area. On the main screen it reads like the milestone card
 * on Daily welcome: "1st milestone", its name, and how far in the pill. With `flag` (under a step, where the
 * percent would say nothing) it has the flag from the map and a chevron instead.
 */
export function MilestoneRow({
  milestone = CURRENT_MILESTONE,
  onOpen,
  className = "",
  flag = false,
}: {
  milestone?: Milestone;
  onOpen: () => void;
  className?: string;
  flag?: boolean;
}) {
  return (
    <button type="button" onClick={onOpen} className={`flex w-full items-center text-left active:bg-fill-subtle ${flag ? "gap-12" : "gap-8"} ${className}`}>
      {flag && <Icon icon={Flag} filled className="shrink-0 text-progress-done" />}
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-body text-text-secondary">{milestone.order}</span>
        <span className="text-title text-text-primary">{milestone.title}</span>
      </span>
      {flag ? (
        <Icon icon={ChevronRight} className="shrink-0 text-border-strong" />
      ) : (
        <span className="shrink-0 rounded-full bg-state-now px-12 py-4 text-body-emphasized text-text-primary">{PERCENT}%</span>
      )}
    </button>
  );
}
