import { Calendar, MessageCircle, TrendingUp, User, type LucideIcon } from "lucide-react";
import { Link } from "react-router";
import { GradualBlur } from "./GradualBlur";
import { Icon } from "./Icon";

type Tab = "today" | "progress" | "messages" | "profile";

const TABS: { key: Tab; label: string; icon: LucideIcon }[] = [
  { key: "today", label: "Today", icon: Calendar },
  { key: "progress", label: "Progress", icon: TrendingUp },
  { key: "messages", label: "Messages", icon: MessageCircle },
  { key: "profile", label: "Profile", icon: User },
];

/**
 * Floating tab bar, iOS style: a frosted pill that floats over the content, with a
 * green "lens" behind the selected tab that slides between tabs.
 *
 * It is absolutely positioned at the bottom of the screen's <main> (which must be
 * `relative`), so the scrolling area needs bottom padding (pb-120) to clear it. A gradual
 * blur sits under it, so content scrolling behind the bar softens instead of cutting off.
 *
 * Messages opens the one conversation with the patient's physio; `unread` shows a dot on its
 * icon. Today, Progress and Messages are built: Profile renders in place, not as a link.
 */
export function BottomTabBar({
  active,
  todayHref,
  messagesHref,
  progressHref = "/patient/progress",
  unread = false,
}: {
  active: Tab;
  todayHref: string;
  messagesHref: string;
  progressHref?: string;
  unread?: boolean;
}) {
  const index = TABS.findIndex((t) => t.key === active);

  return (
    <>
      {/* Content scrolling under the bar softly blurs and fades into the screen background. */}
      <GradualBlur
        position="bottom"
        height={120}
        strength={2}
        layers={8}
        exponential
        tint="color-mix(in srgb, var(--color-bg-screen) 70%, transparent)"
        autoHide
        zIndex={10}
      />
      <nav
        aria-label="Main"
        className="absolute inset-x-16 bottom-[max(16px,env(safe-area-inset-bottom))] z-20 flex rounded-full border border-border-divider bg-surface-card/85 p-4 shadow-card backdrop-blur-xl"
      >
        {/* The lens: one quarter of the bar, slid under the active tab. */}
        <span
          aria-hidden="true"
          className="absolute inset-y-4 left-4 w-[calc((100%-8px)/4)] rounded-full bg-state-now-tint transition-transform duration-300 ease-[cubic-bezier(0.3,1.3,0.5,1)] motion-reduce:transition-none"
          style={{ transform: `translateX(${index * 100}%)` }}
        />
        {TABS.map((tab) => {
          const isActive = tab.key === active;
          const showDot = tab.key === "messages" && unread && !isActive;
          const content = (
            <>
              <span className="relative">
                <Icon icon={tab.icon} size={24} />
                {showDot && (
                  <span className="absolute -top-2 -right-2 size-8 rounded-full bg-action-primary ring-2 ring-surface-card" />
                )}
              </span>
              <span className={isActive ? "text-label" : "text-body-small"}>{tab.label}</span>
            </>
          );
          const className = `relative flex h-56 flex-1 flex-col items-center justify-center gap-2 rounded-full ${
            isActive ? "text-action-primary-pressed" : "text-text-secondary active:bg-fill-subtle"
          }`;
          const href =
            tab.key === "today"
              ? todayHref
              : tab.key === "progress"
                ? progressHref
                : tab.key === "messages"
                  ? messagesHref
                  : null;
          const label = showDot ? `${tab.label}, new message` : undefined;
          return href ? (
            <Link
              key={tab.key}
              to={href}
              aria-label={label}
              aria-current={isActive ? "page" : undefined}
              className={className}
            >
              {content}
            </Link>
          ) : (
            <button key={tab.key} type="button" aria-current={isActive ? "page" : undefined} className={className}>
              {content}
            </button>
          );
        })}
      </nav>
    </>
  );
}
