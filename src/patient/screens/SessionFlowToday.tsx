import { Bell, Moon, Sun } from "lucide-react";
import { useState } from "react";
import heelSlides from "../../assets/heel-slides.jpg";
import { BottomTabBar } from "../../components/BottomTabBar";
import { Icon } from "../../components/Icon";
import { SessionCard } from "../../components/SessionCard";
import { WeekCard } from "../../components/WeekCard";

const DAYS = [
  { label: "Mon", state: "done" },
  { label: "Tue", state: "done" },
  { label: "Rest", state: "rest" },
  { label: "Thu", state: "done" },
  { label: "Fri", state: "today" },
  { label: "Sat", state: "upcoming" },
  { label: "Rest", state: "rest" },
] as const;

/** Patient app, session flow screen 1: one big card per session. */
export default function SessionFlowToday() {
  const [timeOfDay, setTimeOfDay] = useState<"morning" | "evening">("morning");

  return (
    <main className="relative flex flex-1 flex-col">
      <div className="flex flex-1 flex-col gap-16 overflow-y-auto px-16 pt-8 pb-120">
        <div className="flex items-center justify-between">
          <div className="flex flex-col">
            <h1 className="text-title-large text-text-primary">Good morning, Iva</h1>
            <p className="text-body-small text-text-secondary">Friday, 16 October</p>
          </div>
          <button
            type="button"
            aria-label="Notifications, 1 new"
            className="relative flex size-48 items-center justify-center rounded-full border border-border-subtle bg-surface-card"
          >
            <Icon icon={Bell} className="text-text-primary" />
            <span className="absolute top-12 right-12 size-8 rounded-full bg-action-primary ring-2 ring-surface-card" />
          </button>
        </div>

        <WeekCard week={2} toGo={2} days={DAYS.map((d) => ({ ...d }))} />

        <div className="flex flex-col gap-12">
          <h2 className="text-title text-text-primary">Today's sessions</h2>
          <div className="grid grid-cols-2 gap-4 rounded-lg bg-fill-subtle p-4">
            <button
              type="button"
              onClick={() => setTimeOfDay("morning")}
              className={`flex h-48 items-center justify-center gap-8 rounded-md ${
                timeOfDay === "morning"
                  ? "bg-surface-card text-body-emphasized text-text-primary shadow-card"
                  : "text-body text-text-secondary"
              }`}
            >
              <Icon icon={Sun} size={18} />
              Morning
            </button>
            <button
              type="button"
              onClick={() => setTimeOfDay("evening")}
              className={`flex h-48 items-center justify-center gap-8 rounded-md ${
                timeOfDay === "evening"
                  ? "bg-surface-card text-body-emphasized text-text-primary shadow-card"
                  : "text-body text-text-secondary"
              }`}
            >
              <Icon icon={Moon} size={18} />
              Evening
            </button>
          </div>
        </div>

        <SessionCard
          variant="hero"
          href="/patient/session-flow/list"
          image={heelSlides}
          title="Knee mobility"
          done={0}
          total={4}
          minutes={12}
        />

        <div className="flex flex-col gap-8">
          <p className="text-label text-text-secondary uppercase">Also this morning</p>
          <SessionCard
            variant="compact"
            href="/patient/session-flow/list"
            image={heelSlides}
            title="Leg strength"
            meta="3 exercises · 13 min"
          />
        </div>
      </div>
      <BottomTabBar active="today" todayHref="/patient/session-flow" />
    </main>
  );
}
