import type { LucideIcon } from "lucide-react";
import { Check, ChevronRight } from "lucide-react";
import { Link } from "react-router";
import { Icon } from "./Icon";

export function ExerciseRow({
  href,
  image,
  imagePosition = "50% 50%",
  title,
  meta,
  tag,
  done,
}: {
  href: string;
  image: string;
  imagePosition?: string;
  title: string;
  meta: string;
  tag?: { label: string; icon: LucideIcon; tone: "green" | "neutral" };
  done?: boolean;
}) {
  return (
    <Link
      to={href}
      className="flex min-h-88 items-center gap-12 p-12 active:bg-fill-subtle"
    >
      <span className="relative block size-64 shrink-0 rounded-md">
        <img
          src={image}
          alt=""
          className="size-full rounded-md object-cover"
          style={{ objectPosition: imagePosition }}
        />
        {done && (
          <span className="absolute -right-6 -bottom-6 flex size-24 items-center justify-center rounded-full border-2 border-text-inverse bg-progress-done">
            <Icon icon={Check} size={16} className="text-text-inverse" />
          </span>
        )}
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-subtitle text-text-primary">{title}</span>
        <span className="text-body text-text-secondary">
          {done && <span className="text-body-emphasized text-action-primary-pressed">Done</span>}
          {done && " · "}
          {meta}
        </span>
        {tag && (
          <span
            className={`mt-4 inline-flex w-fit items-center gap-4 rounded-full px-8 py-2 text-body-small font-bold ${
              tag.tone === "green"
                ? "bg-state-now-tint text-action-primary-pressed"
                : "bg-fill-subtle text-text-secondary"
            }`}
          >
            <Icon icon={tag.icon} size={16} />
            {tag.label}
          </span>
        )}
      </span>
      <Icon icon={ChevronRight} className="shrink-0 text-border-strong" />
    </Link>
  );
}
