import type { LucideIcon } from "lucide-react";
import { Link } from "react-router";
import { Icon } from "./Icon";

/**
 * Option card from Figma "Option card": a title and optional supporting text, full width,
 * outlined, the whole card is the tap target. No chevron (it's a choice, not a row).
 * Give `to` to navigate, or `onClick` for an answer that stays on the screen.
 *
 * Optional leading `icon` in a round tinted chip. `tone` says where the answer sits on a
 * scale, so a set of options reads as one (e.g. Quick check: fine, sore, more pain):
 * - success: all good, green
 * - neutral: expected, nothing to act on
 * - warning: worth a closer look (amber; text-safe warning colour)
 * Red is not a tone here: red flags get their own treatment, never a card that looks like the rest.
 */
const TONES = {
  success: "bg-feedback-success-bg text-feedback-success",
  neutral: "bg-fill-subtle text-text-secondary",
  warning: "bg-feedback-warning-bg text-feedback-warning-text",
} as const;

export function OptionCard({
  title,
  supportingText,
  icon,
  tone = "neutral",
  to,
  onClick,
}: {
  title: string;
  supportingText?: string;
  icon?: LucideIcon;
  tone?: keyof typeof TONES;
  to?: string;
  onClick?: () => void;
}) {
  const className =
    "flex w-full items-center gap-12 rounded-md border border-border-subtle bg-surface-card p-16 text-left active:bg-fill-subtle";
  const content = (
    <>
      {icon && (
        <span className={`flex size-40 shrink-0 items-center justify-center rounded-full ${TONES[tone]}`}>
          <Icon icon={icon} size={24} />
        </span>
      )}
      <span className="flex min-w-0 flex-col gap-4">
        <span className="text-subtitle text-text-primary">{title}</span>
        {supportingText && <span className="text-body text-text-secondary">{supportingText}</span>}
      </span>
    </>
  );
  return to ? (
    <Link to={to} className={className}>
      {content}
    </Link>
  ) : (
    <button type="button" onClick={onClick} className={className}>
      {content}
    </button>
  );
}
