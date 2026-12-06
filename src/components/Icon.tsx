import type { LucideIcon } from "lucide-react";

/**
 * Every icon goes through this wrapper, like the "Icon / ..." components in Figma.
 * Pass any Lucide icon: <Icon icon={ChevronLeft} />. Colour comes from the parent text colour,
 * so on dark fills put the icon inside text-text-inverse.
 */
export function Icon({
  icon: LucideComponent,
  size = 24,
  label,
  className,
}: {
  icon: LucideIcon;
  size?: 16 | 18 | 24 | 32;
  /** Set only when the icon carries meaning on its own (no visible text next to it). */
  label?: string;
  className?: string;
}) {
  return (
    <LucideComponent
      size={size}
      strokeWidth={2}
      aria-hidden={label ? undefined : true}
      aria-label={label}
      className={className}
    />
  );
}
