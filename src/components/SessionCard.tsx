import { ChevronRight, Clock } from "lucide-react";
import { Link } from "react-router";
import { Icon } from "./Icon";
import { SegmentBar } from "./SegmentBar";

/**
 * Session card from the session flow reference. "hero" (".hero") is the big,
 * one-card-per-session look on surface-emphasis; "compact" (".side") is the
 * smaller horizontal card for any other session that day.
 */
export function SessionCard(
  props:
    | {
        variant: "hero";
        href: string;
        image: string;
        title: string;
        done: number;
        total: number;
        minutes: number;
      }
    | {
        variant: "compact";
        href: string;
        image: string;
        imagePosition?: string;
        title: string;
        meta: string;
      },
) {
  if (props.variant === "hero") {
    const { href, image, title, done, total, minutes } = props;
    return (
      <Link
        to={href}
        className="flex flex-col overflow-hidden rounded-lg bg-surface-emphasis text-text-inverse active:opacity-90"
      >
        <img src={image} alt="" className="aspect-[1200/679] w-full object-cover" />
        <div className="flex flex-col gap-8 p-16">
          <div className="flex items-center justify-between gap-8">
            <span className="text-title-large">{title}</span>
            <Icon icon={ChevronRight} size={24} />
          </div>
          <div className="flex items-center gap-12">
            <SegmentBar done={done} total={total} tone="dark" />
            <span className="flex shrink-0 items-center gap-4 text-label">
              {done}/{total}
              <span className="opacity-70">·</span>
              <Icon icon={Clock} size={16} />
              {minutes} min
            </span>
          </div>
        </div>
      </Link>
    );
  }

  const { href, image, imagePosition = "50% 50%", title, meta } = props;
  return (
    <Link
      to={href}
      className="flex min-h-120 items-stretch overflow-hidden rounded-lg border border-border-subtle bg-surface-card active:bg-fill-subtle"
    >
      <img
        src={image}
        alt=""
        className="w-[136px] shrink-0 object-cover"
        style={{ objectPosition: imagePosition }}
      />
      <span className="flex flex-1 flex-col justify-center gap-4 px-16 py-12">
        <span className="text-subtitle text-text-primary">{title}</span>
        <span className="text-body text-text-secondary">{meta}</span>
      </span>
      <span className="flex shrink-0 items-center pr-16">
        <Icon icon={ChevronRight} className="text-border-strong" />
      </span>
    </Link>
  );
}
