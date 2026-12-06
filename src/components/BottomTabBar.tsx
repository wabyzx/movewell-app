import { Calendar, TrendingUp, User, type LucideIcon } from "lucide-react";
import { Link } from "react-router";
import { Icon } from "./Icon";

type Tab = "today" | "progress" | "profile";

const TABS: { key: Tab; label: string; icon: LucideIcon }[] = [
  { key: "today", label: "Today", icon: Calendar },
  { key: "progress", label: "Progress", icon: TrendingUp },
  { key: "profile", label: "Profile", icon: User },
];

/**
 * Bottom tab bar from the session flow reference (".nav"). Only "Today" is
 * built in this app so far: Progress and Profile render in place, not as links.
 */
export function BottomTabBar({ active, todayHref }: { active: Tab; todayHref: string }) {
  return (
    <nav className="flex gap-4 border-t border-border-divider bg-surface-card px-16 pt-8 pb-24">
      {TABS.map((tab) => {
        const isActive = tab.key === active;
        const content = (
          <>
            <Icon icon={tab.icon} size={24} />
            <span className={`text-body-small ${isActive ? "font-bold" : ""}`}>{tab.label}</span>
          </>
        );
        const className = `flex flex-1 flex-col items-center gap-2 rounded-lg py-4 ${
          isActive
            ? "bg-fill-subtle font-bold text-text-primary"
            : "text-text-secondary"
        }`;
        return tab.key === "today" ? (
          <Link key={tab.key} to={todayHref} className={className}>
            {content}
          </Link>
        ) : (
          <button key={tab.key} type="button" className={className}>
            {content}
          </button>
        );
      })}
    </nav>
  );
}
