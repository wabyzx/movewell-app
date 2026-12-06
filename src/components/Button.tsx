import type { ButtonHTMLAttributes, ReactNode, Ref } from "react";

type Variant = "primary" | "secondary" | "pain" | "text";

const styles: Record<Variant, string> = {
  primary:
    "h-56 w-full rounded-full bg-action-primary px-24 text-text-inverse active:bg-action-primary-pressed",
  secondary:
    "h-56 w-full rounded-full border border-border-subtle bg-surface-card px-24 text-text-primary active:bg-fill-subtle",
  // Red is for pain: the "It hurts" button. Soft tint, red text, no alarm icon.
  pain: "h-56 w-full rounded-full border border-feedback-error-border bg-feedback-error-bg px-16 text-feedback-error-text active:bg-feedback-error-border",
  text: "min-h-48 px-8 text-action-primary active:text-action-primary-pressed",
};

/** Button from Figma "Button": Primary, Secondary, Text, plus Pain ("It hurts"). Pressed is the only state (no hover). */
export function Button({
  variant = "primary",
  leading,
  trailing,
  className = "",
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  ref?: Ref<HTMLButtonElement>;
  leading?: ReactNode;
  trailing?: ReactNode;
}) {
  return (
    <button
      type="button"
      className={`inline-flex items-center justify-center gap-8 text-body-emphasized disabled:opacity-40 ${styles[variant]} ${className}`}
      {...rest}
    >
      {leading}
      {children}
      {trailing}
    </button>
  );
}
