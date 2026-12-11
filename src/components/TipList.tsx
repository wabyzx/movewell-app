import { Check, X } from "lucide-react";
import { Icon } from "./Icon";

/**
 * Do / Avoid card for an exercise: "Key points" (green checks) and "Common mistakes" (red X).
 * Only the X marks are red; the text stays primary.
 */
export function TipList({ title, items, tone }: { title: string; items: string[]; tone: "do" | "avoid" }) {
  return (
    <section className="flex w-full flex-col gap-12 rounded-lg border border-border-subtle bg-surface-card p-16">
      <h3 className="text-title text-text-primary">{title}</h3>
      <ul className="flex flex-col gap-12">
        {items.map((item, i) => (
          <li key={i} className="flex gap-12">
            <Icon
              icon={tone === "do" ? Check : X}
              className={`shrink-0 ${tone === "do" ? "text-feedback-success" : "text-feedback-error"}`}
            />
            <span className="text-body text-text-primary">{item}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
