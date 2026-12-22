import { Check, ChevronRight, Flag } from "lucide-react";
import { Icon } from "../../components/Icon";
import type { Stop } from "./recovery";

/** The path as a list, with the same markers as on the map. For anyone who finds a list easier. */
export function StopList({ stops, onSelect }: { stops: Stop[]; onSelect: (id: string) => void }) {
  return (
    <ul className="flex flex-col">
      {stops.map((s) => (
        <li key={s.id} className="border-b border-border-divider last:border-0">
          <button
            type="button"
            onClick={() => onSelect(s.id)}
            className="flex min-h-64 w-full items-center gap-12 py-8 text-left active:bg-fill-subtle"
          >
            <span className="flex size-32 shrink-0 items-center justify-center">
              {s.kind === "milestone" ? (
                <Icon icon={Flag} filled className="text-progress-done" />
              ) : s.state === "done" ? (
                <span className="flex size-24 items-center justify-center rounded-full bg-surface-emphasis text-text-inverse">
                  <Icon icon={Check} size={16} />
                </span>
              ) : s.state === "now" ? (
                <span className="size-24 rounded-full border-[5px] border-surface-emphasis bg-surface-card" />
              ) : (
                <span className="size-16 rounded-full border-2 border-text-secondary" />
              )}
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className={`text-text-primary ${s.kind === "milestone" || s.state === "now" ? "text-body-emphasized" : "text-body"}`}>
                {s.title}
              </span>
              {s.kind === "milestone" && (
                <span className="text-body-small text-text-secondary">
                  {s.order}
                </span>
              )}
              {s.kind === "step" && s.state === "now" && <span className="text-body-small text-text-secondary">You are here</span>}
              {s.kind === "step" && s.state === "done" && <span className="text-body-small text-text-secondary">{s.check}</span>}
            </span>
            <Icon icon={ChevronRight} className="shrink-0 text-border-strong" />
          </button>
        </li>
      ))}
    </ul>
  );
}
