import { Link, Navigate, Route, Routes } from "react-router";
import PatientShell from "./patient/PatientShell";
import PatientDailyWelcome from "./patient/screens/DailyWelcome";
import Exercise from "./patient/screens/Exercise";
import PainReport from "./patient/screens/PainReport";
import Progress from "./patient/screens/Progress";
import QuickCheck from "./patient/screens/QuickCheck";
import SessionCheckIn from "./patient/screens/SessionCheckIn";
import SessionFlowToday from "./patient/screens/SessionFlowToday";
import SessionInProgress from "./patient/screens/SessionInProgress";
import SessionList from "./patient/screens/SessionList";
import Messages from "./patient/messaging/Messages";
import PhysioShell from "./physio/PhysioShell";
import PhysioDailyActivity from "./physio/screens/DailyActivity";
import TokensPage from "./tokens-preview/TokensPage";

function Home() {
  const links = [
    { to: "/patient", label: "Patient app", note: "Starts at the daily welcome, then the session flow" },
    { to: "/patient/pain-report", label: "Pain report (orb)", note: "Opens from \"It hurts\" in the exercise player, which isn't built yet" },
    { to: "/patient/session-flow/check-in/knee-mobility", label: "Check-in after a session", note: "Pain, then how hard it was. Opens from \"Finish session\"" },
    { to: "/patient/messaging/chat", label: "Messages", note: "The chat with Vesela, also the Messages tab on Today" },
    { to: "/patient/session-flow/quick-check", label: "Something feels wrong", note: "Quick check, its last card opens the chat with Vesela (so does the pain report)" },
    { to: "/physio", label: "Physio workspace", note: "Direction not final yet" },
    { to: "/tokens", label: "Design tokens", note: "Check colors, type, spacing" },
  ];
  return (
    <main className="mx-auto flex max-w-[480px] flex-col gap-16 p-24">
      <h1 className="text-headline">MoveWell</h1>
      {links.map((l) => (
        <Link
          key={l.to}
          to={l.to}
          className="flex flex-col gap-4 rounded-lg border border-border-subtle bg-surface-card p-16 shadow-card active:bg-state-now-tint"
        >
          <span className="text-subtitle">{l.label}</span>
          <span className="text-body-small text-text-secondary">{l.note}</span>
        </Link>
      ))}
    </main>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/patient" element={<PatientShell />}>
        <Route index element={<PatientDailyWelcome />} />
        <Route path="welcome" element={<PatientDailyWelcome />} />
        <Route path="session-flow" element={<SessionFlowToday />} />
        <Route path="session-flow/list" element={<Navigate to="/patient/session-flow/list/knee-mobility" replace />} />
        <Route path="session-flow/list/:sessionId" element={<SessionList />} />
        <Route path="session-flow/in-progress" element={<SessionInProgress />} />
        <Route path="session-flow/quick-check" element={<QuickCheck />} />
        <Route path="session-flow/check-in/:sessionId" element={<SessionCheckIn />} />
        <Route path="session-flow/exercise/:slug" element={<Exercise />} />
        <Route path="session-flow/preview" element={<Navigate to="/patient/session-flow/exercise/heel-slides" replace />} />
        <Route path="progress" element={<Progress />} />
        <Route path="pain-report" element={<PainReport />} />
        {/* Messaging test. */}
        {/* Today has the Messages tab now; the old messaging-test address lands there. */}
        <Route path="messaging" element={<Navigate to="/patient/session-flow" replace />} />
        <Route path="messaging/chat" element={<Messages />} />
        {/* Quick check and the pain report open the chat themselves now; old links still land. */}
        <Route path="messaging/quick-check" element={<Navigate to="/patient/session-flow/quick-check" replace />} />
        <Route path="messaging/pain-report" element={<Navigate to="/patient/pain-report" replace />} />
      </Route>
      <Route path="/physio" element={<PhysioShell />}>
        <Route index element={<PhysioDailyActivity />} />
      </Route>
      <Route path="/tokens" element={<TokensPage />} />
    </Routes>
  );
}
