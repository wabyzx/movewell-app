import { Calendar, TrendingUp, User, type LucideIcon } from "lucide-react";
import { Link } from "react-router";
import { GradualBlur } from "./GradualBlur";
import { Icon } from "./Icon";

type Tab = "today" | "progress" | "profile";

const TABS: { key: Tab; label: string; icon: LucideIcon }[] = [
  { key: "today", label: "Today", icon: Calendar },
  { key: "progress", label: "Progress", icon: TrendingUp },
  { key: "profile", label: "Profile", icon: User },
];

/**
 * Floating tab bar, iOS style: a frosted pill that floats over the content, with a
 * green "lens" behind the selected tab that slides between tabs.
 *
 * It is absolutely positioned at the bottom of the screen's <main> (which must be
 * `relative`), so the scrolling area needs bottom padding (pb-120) to clear it. A gradual
 * blur sits under it, so content scrolling behind the bar softens instead of cutting off.
 * Only "Today" is built so far: Progress and Profile render in place, not as links.
 */
export function BottomTabBar({ active, todayHref }: { active: Tab; todayHref: string }) {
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
        {/* The lens: one third of the bar, slid under the active tab. */}
        <span
          aria-hidden="true"
          className="absolute inset-y-4 left-4 w-[calc((100%-8px)/3)] rounded-full bg-state-now-tint transition-transform duration-300 ease-[cubic-bezier(0.3,1.3,0.5,1)] motion-reduce:transition-none"
          style={{ transform: `translateX(${index * 100}%)` }}
        />
        {TABS.map((tab) => {
          const isActive = tab.key === active;
          const content = (
            <>
              <Icon icon={tab.icon} size={24} />
              <span className={isActive ? "text-label" : "text-body-small"}>{tab.label}</span>
            </>
          );
          const className = `relative flex h-56 flex-1 flex-col items-center justify-center gap-2 rounded-full ${
            isActive ? "text-action-primary-pressed" : "text-text-secondary active:bg-fill-subtle"
          }`;
          return tab.key === "today" ? (
            <Link
              key={tab.key}
              to={todayHref}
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
