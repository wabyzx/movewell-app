import { X } from "lucide-react";
import { useState } from "react";
import { Icon } from "./Icon";

/**
 * Message card from Figma "Message card" (Tonal, no icon): title, body, an optional text action
 * ("See why") that opens more detail in place, and an optional dismiss X.
 */
export function MessageCard({
  title,
  body,
  action,
  detail,
  onDismiss,
}: {
  title: string;
  body: string;
  /** Text action under the body. With detail, it reveals the detail in place. */
  action?: string;
  detail?: string;
  onDismiss?: () => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative flex w-full flex-col gap-4 rounded-md bg-fill-subtle p-16 pr-56">
      <p className="text-body-emphasized text-text-primary">{title}</p>
      <p className="text-body text-text-secondary">
        {body}
        {action && detail && !open && (
          <>
            {" "}
            <button
              type="button"
              onClick={() => setOpen(true)}
              // Inline like Figma, with the tap area grown to 48px tall
              className="relative text-label text-action-primary after:absolute after:-inset-x-8 after:-inset-y-12 active:text-action-primary-pressed"
            >
              {action}
            </button>
          </>
        )}
      </p>
      {open && <p className="text-body text-text-primary">{detail}</p>}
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
