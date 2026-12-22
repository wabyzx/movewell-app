import { useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router";
import { PainScreen } from "../../components/PainScreen";

/**
 * Patient app, P05 "It hurts": pain report. The screen itself is PainScreen, shared with the check-in
 * after a session (SessionCheckIn).
 * Starts with no level chosen, so the patient isn't anchored on a number.
 * From the quick check's "More pain than usual" (?from=check) it opens at 5, the middle of the scale: she
 * already said it hurts more, so she only moves it up or down. No exercise is paused then.
 */
export default function PainReport() {
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();
  const fromCheck = params.get("from") === "check";
  const [value, setValue] = useState<number | null>(fromCheck ? 5 : null);

  function close() {
    // Back to where the patient came from; opened directly, go to the session.
    if (location.key !== "default") navigate(-1);
    else navigate("/patient/session-flow");
  }

  return (
    <PainScreen
      title={fromCheck ? "Morning session" : "Exercise paused"}
      question="How much does it hurt right now?"
      value={value}
      onChange={setValue}
      // Nothing to send the report to yet: for the prototype, Continue goes back to Today.
      onContinue={() => navigate("/patient/session-flow")}
      onClose={close}
      // Opens the chat with Vesela, ready to send what feels wrong in one tap.
      onRedFlag={() => navigate("/patient/messaging/chat?concern=1")}
    />
  );
}
