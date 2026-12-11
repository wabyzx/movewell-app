import type { LucideIcon } from "lucide-react";
import { EllipsisVertical } from "lucide-react";
import { type KeyboardEvent, useEffect, useId, useRef, useState } from "react";
import { Icon } from "./Icon";

export type KebabMenuItem = {
  label: string;
  /** Optional leading icon; pass a className to colour it (e.g. text-progress-done for a done mark). */
  icon?: LucideIcon;
  iconClassName?: string;
  onSelect: () => void;
};

/**
 * Kebab (three dots) button for a screen's top bar, opening a small menu under it.
 * 48px target, pressed state only. Closes on a tap outside, on Escape (focus returns to the
 * button) and after an item is chosen. Arrow keys move between items.
 */
export function KebabMenu({ label = "More options", items }: { label?: string; items: KebabMenuItem[] }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    menuRef.current?.querySelector<HTMLButtonElement>("[role=menuitem]")?.focus();
    function onPointerDown(e: PointerEvent) {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  function onMenuKeyDown(e: KeyboardEvent) {
    const all = [...(menuRef.current?.querySelectorAll<HTMLButtonElement>("[role=menuitem]") ?? [])];
    const i = all.indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === "Escape") {
      setOpen(false);
      buttonRef.current?.focus();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      all[(i + 1) % all.length]?.focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      all[(i - 1 + all.length) % all.length]?.focus();
    } else if (e.key === "Tab") {
      setOpen(false);
    }
  }

  return (
    <div ref={wrapRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen((o) => !o)}
        className="flex size-48 items-center justify-center rounded-full text-text-primary active:bg-fill-subtle"
      >
        <Icon icon={EllipsisVertical} />
      </button>
      {open && (
        <div
          ref={menuRef}
          id={menuId}
          role="menu"
          aria-label={label}
          onKeyDown={onMenuKeyDown}
          // Top-bar buttons sit flush with the screen edge; the menu lines up with the 16px content margin.
          className="absolute top-full right-16 z-10 mt-4 w-max overflow-hidden rounded-md border border-border-subtle bg-surface-card py-4 shadow-card"
        >
          {items.map((item) => (
            <button
              key={item.label}
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                item.onSelect();
              }}
              className="flex min-h-48 w-full items-center gap-12 px-16 text-body text-text-primary active:bg-fill-subtle"
            >
              {item.icon && <Icon icon={item.icon} className={item.iconClassName} />}
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
