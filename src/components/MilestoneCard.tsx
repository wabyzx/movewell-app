import type { ReactNode } from "react";
import trail from "../assets/milestone-card/trail.svg";

/**
 * Milestone card from Figma "Milestone card" (node 1466:6702). The trail
 * (done / current / upcoming exercise nodes and the flag) is a fixed
 * illustration exported from Figma, kept at its captured geometry.
 */
export function MilestoneCard({
  eyebrow,
  title,
  percent,
  working,
}: {
  eyebrow: string;
  title: string;
  percent: number;
  working: ReactNode;
}) {
  return (
    <div className="flex w-full flex-col gap-16 rounded-lg border border-border-subtle bg-surface-card p-16 shadow-card">
      <div className="flex w-full items-start justify-between gap-8">
        <div className="flex flex-col">
          <p className="text-body text-text-secondary">{eyebrow}</p>
          <p className="text-title text-text-primary">{title}</p>
        </div>
        <div className="flex shrink-0 items-center rounded-full bg-state-now px-12 py-4">
          <p className="text-body-emphasized text-text-primary">{percent}%</p>
        </div>
      </div>
      <img src={trail} alt="" className="h-48 w-full" />
      <p className="text-body text-text-primary">
        Working on: <span className="text-body-emphasized">{working}</span>
      </p>
    </div>
  );
}
