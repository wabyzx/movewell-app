import { Bell, Moon, Sun } from "lucide-react";
import { useState } from "react";
import { useSearchParams } from "react-router";
import { TabBarWithMessages } from "../../components/TabBarWithMessages";
import { Icon } from "../../components/Icon";
import { SessionCard } from "../../components/SessionCard";
import { WeekCard } from "../../components/WeekCard";
import { SESSIONS, sessionHref, type SessionId } from "../exercises";

const DAYS = [
  { label: "Mon", state: "done" },
  { label: "Tue", state: "done" },
  { label: "Rest", state: "rest" },
  { label: "Thu", state: "done" },
  { label: "Fri", state: "today" },
  { label: "Sat", state: "upcoming" },
  { label: "Rest", state: "rest" },
] as const;

type Session = { id: SessionId; title: string; done: number; total: number; minutes: number };

/**
 * Today's morning sessions (titles, counts and minutes from SESSIONS). Sessions can be done in
 * any order. Prototype states:
 *   (none)                     nothing started, all open
 *   ?started=knee-mobility     Knee mobility in progress, 2 of 4 (matches the in-progress screen)
 *   ?done=knee-mobility        Knee mobility finished
 */
function morningSessions(params: URLSearchParams): Session[] {
  return Object.values(SESSIONS).map((s) => {
    const total = s.exercises.length;
    const done = params.get("done") === s.id ? total : params.get("started") === s.id ? 2 : 0;
    return { id: s.id, title: s.title, done, total, minutes: s.minutes };
  });
}

const isDone = (s: Session) => s.done >= s.total;
const isStarted = (s: Session) => s.done > 0 && !isDone(s);

/**
 * Messaging test: copy of SessionFlowToday (the current Today stays untouched) with the
 * four-tab bar. Messages shows an unread dot. The session cards still open the current flow.
 *
 * Patient app, session flow screen 1. Sessions can be done in any order. Open sessions are
 * full-size cards in plan order and the first one is dark (the one bold card). A started one
 * moves to the top, so it gets the dark card, to pick up where you left off. Finished ones
 * shrink to the done card at the end.
 */
export default function TodayMessaging() {
  const [timeOfDay, setTimeOfDay] = useState<"morning" | "evening">("morning");
  const [params] = useSearchParams();
  const sessions = morningSessions(params);
  // A started session goes first (if two are half done, the first in plan order); only open[0] is dark.
  const resume = sessions.find(isStarted);
  const open = sessions.filter((s) => !isDone(s)).sort((a, b) => Number(b === resume) - Number(a === resume));
  const finished = sessions.filter(isDone);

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

        {/* Sessions still to do: all the same full size. The first is dark (see the comment on the component). */}
        {open.map((s) => (
          <SessionCard
            key={s.id}
            variant="hero"
            tone={s === open[0] ? "dark" : "secondary"}
            // In progress opens the in-progress screen, which only exists for Knee mobility so far.
            href={s === resume && s.id === "knee-mobility" ? "/patient/session-flow/in-progress" : sessionHref(s.id)}
            image={SESSIONS[s.id].exercises[0].image}
            title={s.title}
            done={s.done}
            total={s.total}
            minutes={s.minutes}
          />
        ))}

        {/* Finished sessions shrink to the smaller done card and move to the end. */}
        {finished.map((s) => (
          <SessionCard
            key={s.id}
            variant="done"
            href={`${sessionHref(s.id)}?done=1`}
            image={SESSIONS[s.id].exercises[0].image}
            title={s.title}
            total={s.total}
          />
        ))}
      </div>
      <TabBarWithMessages active="today" todayHref="/patient/messaging" messagesHref="/patient/messaging/chat" unread />
    </main>
  );
}
