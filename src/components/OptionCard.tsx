import { Link } from "react-router";

/**
 * Option card from Figma "Option card": a title and optional supporting text, full width,
 * outlined, the whole card is the tap target. No chevron (it's a choice, not a row).
 * Give `to` to navigate, or `onClick` for an answer that stays on the screen.
 */
export function OptionCard({
  title,
  supportingText,
  to,
  onClick,
}: {
  title: string;
  supportingText?: string;
  to?: string;
  onClick?: () => void;
}) {
  const className =
    "flex w-full flex-col gap-4 rounded-md border border-border-subtle bg-surface-card p-16 text-left active:bg-fill-subtle";
  const content = (
    <>
      <span className="text-subtitle text-text-primary">{title}</span>
      {supportingText && <span className="text-body text-text-secondary">{supportingText}</span>}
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
