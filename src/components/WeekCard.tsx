import { Flag } from "lucide-react";
import { Icon } from "./Icon";

export type DayState = "done" | "today" | "rest" | "upcoming";

/** One day's ring. Also under the graph on Progress. */
export function DayMark({ state }: { state: DayState }) {
  if (state === "done") {
    return (
      <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true">
        <circle cx="20" cy="20" r="17" fill="none" stroke="var(--color-progress-done)" strokeWidth="2.5" />
        <circle cx="20" cy="20" r="10.5" fill="var(--color-progress-done)" />
        <path
          d="M15.8 20.2l2.8 2.8 5.6-5.8"
          fill="none"
          stroke="var(--color-text-inverse)"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (state === "today") {
    return (
      <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true" style={{ overflow: "visible" }}>
        <circle cx="20" cy="20" r="17" fill="none" stroke="var(--color-progress-done)" strokeOpacity="0.7" strokeWidth="2.5" />
        <circle cx="20" cy="20" r="10.5" fill="none" stroke="var(--color-progress-done)" strokeOpacity="0.35" strokeWidth="2" />
        <circle cx="20" cy="3" r="4.5" fill="var(--color-progress-done)" stroke="var(--color-text-inverse)" strokeWidth="2" />
      </svg>
    );
  }
  if (state === "rest") {
    return (
      <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true">
        <circle cx="20" cy="20" r="17" fill="none" stroke="var(--color-border-strong)" strokeWidth="1.5" strokeDasharray="2 4" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true">
      <circle cx="20" cy="20" r="17" fill="none" stroke="var(--color-border-subtle)" strokeWidth="1.5" />
      <circle cx="20" cy="20" r="10.5" fill="none" stroke="var(--color-border-divider)" strokeWidth="1.5" />
    </svg>
  );
}

/** Week card from the session flow reference (".card.week"): week number, sessions to go, 7-day tracker. */
export function WeekCard({
  week,
  toGo,
  days,
}: {
  week: number;
  toGo: number;
  days: { label: string; state: DayState }[];
}) {
  return (
    <div className="flex w-full flex-col gap-12 rounded-lg border border-border-subtle bg-surface-card p-16">
      <div className="flex items-center justify-between">
        <span className="text-title text-text-primary">Week {week}</span>
        <span className="flex items-center gap-4 text-label text-action-primary-pressed">
          <Icon icon={Flag} size={16} />
          {toGo} to go
        </span>
      </div>
      <div className="grid grid-cols-7 gap-4">
        {days.map((d, i) => (
          <div key={i} className="flex flex-col items-center gap-4">
            <DayMark state={d.state} />
            <span className={`text-text-primary ${d.state === "today" ? "text-label" : "text-body-small"}`}>
              {d.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
