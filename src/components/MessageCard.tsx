import { CircleCheck, Info, X } from "lucide-react";
import { useState } from "react";
import { Icon } from "./Icon";

/**
 * Message card: title, an optional body, an optional text action ("See why") that opens more detail in
 * place, and an optional dismiss X. Tone "info" uses the feedback/info colours with an Info icon,
 * "success" the feedback/success ones with a check.
 */
const TONES = {
  neutral: "border-border-subtle bg-surface-card",
  info: "border-feedback-info-border bg-feedback-info-bg",
  success: "border-transparent bg-feedback-success-bg",
};

export function MessageCard({
  tone = "neutral",
  title,
  body,
  action,
  detail,
  onDismiss,
}: {
  tone?: keyof typeof TONES;
  title: string;
  body?: string;
  /** Text action after the body. With detail, it reveals the detail in place. */
  action?: string;
  detail?: string;
  onDismiss?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const info = tone === "info";
  return (
    <div
      className={`relative flex w-full gap-12 rounded-lg border p-16 ${onDismiss ? "pr-56" : ""} ${TONES[tone]}`}
    >
      {info && <Icon icon={Info} className="shrink-0 text-feedback-info" />}
      {tone === "success" && <Icon icon={CircleCheck} className="shrink-0 text-feedback-success" />}
      <div className="flex flex-col gap-4">
        <p className="text-body-emphasized text-pretty text-text-primary">{title}</p>
        {body && (
          <p className="text-body text-text-secondary">
            {body}
            {action && detail && !open && (
              <>
                {" "}
                <button
                  type="button"
                  onClick={() => setOpen(true)}
                  // Inline, with the tap area grown to 48px tall
                  className={`relative text-label after:absolute after:-inset-x-8 after:-inset-y-12 ${
                    info ? "text-feedback-info-text" : "text-action-primary active:text-action-primary-pressed"
                  }`}
                >
                  {action}
                </button>
              </>
            )}
          </p>
        )}
        {open && <p className="text-body text-text-primary">{detail}</p>}
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss"
          className="absolute top-4 right-4 flex size-48 items-center justify-center rounded-full text-text-primary active:bg-fill-subtle"
        >
          <Icon icon={X} />
        </button>
      )}
    </div>
  );
}
