import { Check, type LucideIcon } from "lucide-react";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { Link, useNavigate } from "react-router";
import { Icon } from "./Icon";

/**
 * Option card from Figma "Option card": a title and optional supporting text, full width,
 * the whole card is the tap target. No chevron (it's a choice, not a row).
 * Frosted, like the floating tab bar: a translucent card fill with a backdrop blur and
 * shadow-card, no outline, so a screen background (e.g. AuroraBackground) tints through.
 * Give `to` to navigate, or `onClick` for an answer that stays on the screen; `selected` then shows it
 * as chosen, with the same look (green ring, check).
 *
 * Optional leading `icon` in a round tinted chip. `tone` says where the answer sits on a
 * scale, so a set of options reads as one (e.g. Quick check: fine, sore, more pain):
 * - success: all good, green
 * - neutral: expected, nothing to act on
 * - warning: worth a closer look (amber; text-safe warning colour)
 * - redFlag: something may be wrong. The only red: a red chip and a soft red outline mark the
 *   card; its text stays text-primary (red is for pain and red flags only, see CLAUDE.md).
 *
 * Tapping: pressed, the card settles in slightly. With `to`, a tap first shows the answer as
 * chosen (green ring, the chip turns into a check) and navigates a moment later, so the patient
 * sees what they picked and a slip of the thumb is noticeable.
 */
const TONES = {
  success: "bg-feedback-success-bg text-feedback-success",
  neutral: "bg-fill-subtle text-text-secondary",
  warning: "bg-feedback-warning-bg text-feedback-warning-text",
  redFlag: "bg-feedback-error-bg text-feedback-error",
} as const;

/** How long the chosen state stays on screen before navigating. */
const CONFIRM_MS = 350;

export function OptionCard({
  title,
  supportingText,
  icon,
  tone = "neutral",
  to,
  onClick,
  selected,
}: {
  title: string;
  supportingText?: string;
  icon?: LucideIcon;
  tone?: keyof typeof TONES;
  to?: string;
  onClick?: () => void;
  selected?: boolean;
}) {
  const navigate = useNavigate();
  const [tapped, setTapped] = useState(false);
  const chosen = tapped || !!selected;
  const timer = useRef<number>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  function choose(e: MouseEvent) {
    // Let new-tab and modified clicks behave like a normal link.
    if (!to || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    if (chosen) return;
    setTapped(true);
    timer.current = window.setTimeout(() => navigate(to), CONFIRM_MS);
  }

  const className = `flex w-full items-center gap-12 rounded-md p-16 text-left shadow-card backdrop-blur-xl transition duration-150 ease-out-expo active:scale-98 active:bg-surface-card motion-reduce:transition-none motion-reduce:active:scale-100 ${
    chosen
      ? "bg-surface-card ring-2 ring-action-primary"
      : `bg-surface-card/75 ${tone === "redFlag" ? "ring-1 ring-inset ring-feedback-error-border" : ""}`
  }`;
  const content = (
    <>
      {icon && (
        <span
          className={`flex size-40 shrink-0 items-center justify-center rounded-full transition-colors duration-150 ease-out-expo motion-reduce:transition-none ${
            chosen ? "bg-action-primary text-text-inverse" : TONES[tone]
          }`}
        >
          <Icon icon={chosen ? Check : icon} size={24} />
        </span>
      )}
      <span className="flex min-w-0 flex-col gap-4">
        <span className="text-subtitle text-text-primary">{title}</span>
        {supportingText && <span className="text-body text-pretty text-text-secondary">{supportingText}</span>}
      </span>
    </>
  );
  return to ? (
    <Link to={to} onClick={choose} aria-current={chosen ? "true" : undefined} className={className}>
      {content}
    </Link>
  ) : (
    <button type="button" onClick={onClick} aria-pressed={selected} className={className}>
      {content}
    </button>
  );
}
