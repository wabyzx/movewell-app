import { Check, ChevronRight, Clock } from "lucide-react";
import { Link } from "react-router";
import { Icon } from "./Icon";
import { SegmentBar } from "./SegmentBar";

/**
 * Session card from the session flow reference (".hero"), one per session on Today.
 * "hero" is a session still to do: the first one dark on surface-emphasis (the one bold
 * card; a started session goes first), the rest on surface-emphasis-secondary (Dial green).
 * "done" is a finished session: a smaller horizontal card whose
 * photo keeps the hero's 1200:679 ratio (no new crop), title over "✓ Done". No segment
 * bar: a full bar only repeats "Done". Done lives in the text, never on the photo, so
 * the check always sits on surface-card and keeps its contrast.
 */
export function SessionCard(
  props:
    | {
        variant: "hero";
        href: string;
        image: string;
        title: string;
        done: number;
        total: number;
        minutes: number;
        /** "dark" (default) is the first open session, the one bold card on the screen.
         *  "secondary" is every other open session: same size, Dial green band, white text. */
        tone?: "dark" | "secondary";
      }
    | {
        variant: "done";
        href: string;
        image: string;
        title: string;
        total: number;
      },
) {
  if (props.variant === "hero") {
    const { href, image, title, done, total, minutes, tone = "dark" } = props;
    return (
      <Link
        to={href}
        aria-label={`${title}, ${done} of ${total} exercises done, about ${minutes} minutes. Open session`}
        className={`flex flex-col overflow-hidden rounded-lg text-text-inverse active:opacity-90 ${
          tone === "dark" ? "bg-surface-emphasis" : "bg-surface-emphasis-secondary"
        }`}
      >
        <img src={image} alt="" className="aspect-[1200/679] w-full object-cover" />
        <div className="flex flex-col gap-8 p-16">
          <div className="flex items-center justify-between gap-8">
            <span className="text-title-large">{title}</span>
            <Icon icon={ChevronRight} size={24} />
          </div>
          <div className="flex items-center gap-12">
            <SegmentBar done={done} total={total} tone="dark" />
            <span className="flex shrink-0 items-center gap-4 text-label">
              {done}/{total}
              <span className="opacity-70">·</span>
              <Icon icon={Clock} size={16} />
              {minutes} min
            </span>
          </div>
        </div>
      </Link>
    );
  }

  const { href, image, title, total } = props;
  return (
    <Link
      to={href}
      aria-label={`${title}, done, ${total} of ${total} exercises. Open session`}
      className="flex min-h-88 items-center overflow-hidden rounded-lg border border-border-subtle bg-surface-card text-text-primary active:bg-fill-subtle"
    >
      {/* Width is the hero's 1200:679 ratio at the card's 88px height, so the photo crops like the
          hero. If a long title wraps and the card grows, the photo stretches with it (no white gap). */}
      <img src={image} alt="" className="w-[155.5px] shrink-0 self-stretch object-cover" />
      <div className="flex min-w-0 flex-1 flex-col gap-4 px-16 py-12">
        <span className="text-subtitle">{title}</span>
        <span className="flex items-center gap-4 text-body-emphasized text-action-primary-pressed">
          <Icon icon={Check} size={18} className="text-progress-done" />
          Done
        </span>
      </div>
      <Icon icon={ChevronRight} size={24} className="mr-16 shrink-0" />
    </Link>
  );
}
