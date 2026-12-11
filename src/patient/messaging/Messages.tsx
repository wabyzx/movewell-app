import { Check, CircleAlert, Phone, SendHorizontal } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { useSearchParams } from "react-router";
import { EmergencySheet } from "../../components/EmergencySheet";
import { Icon } from "../../components/Icon";
import { TabBarWithMessages } from "../../components/TabBarWithMessages";

/**
 * Messaging test: the Messages tab. One conversation with the patient's physio (each patient has
 * one), so the tab opens straight into it, no inbox.
 *
 * "Something feels wrong" (Quick check, pain report) opens this with ?concern=1: the thread ends
 * with a short prompt and one-tap answers. A tap sends a structured card to Vesela at once and
 * flags her; the patient can add a note after, but doesn't have to.
 * Red-flag answers (set by the physio for each plan) also send and flag, then open the 112 sheet.
 * 112 is never a chat message: the chat is answered later, an emergency can't wait.
 */

/** Everyday concerns. Sample copy for Iva's knee plan. */
const CONCERNS = ["Swelling", "A new kind of pain", "My knee feels unstable"];

/** Red flags the physio set for this plan (here: after knee surgery). Each opens the 112 sheet. */
const RED_FLAGS = [
  {
    label: "Chest pain or hard to breathe",
    reason: "Chest pain or trouble breathing can be serious and needs help right away.",
  },
  {
    label: "Pain, swelling or warmth in my calf",
    reason: "Pain, swelling or warmth in the calf after surgery can be serious and needs checking right away.",
  },
];

type Item =
  | { kind: "day"; label: string }
  | { kind: "note"; text: string }
  | { kind: "message"; from: "physio" | "me"; text: string; time: string }
  | { kind: "concern"; text: string; urgent: boolean; time: string }
  | { kind: "prompt" };

const HISTORY: Item[] = [
  { kind: "note", text: "Vesela usually replies within one working day." },
  { kind: "day", label: "Yesterday" },
  {
    kind: "message",
    from: "physio",
    text: "Hi Iva, from Monday I've added calf stretches to your evening session. Start gently, 2 sets.",
    time: "16:20",
  },
  { kind: "message", from: "me", text: "Thanks! Should I feel the stretch behind the knee?", time: "18:05" },
  {
    kind: "message",
    from: "physio",
    text: "Yes, a gentle pull behind the knee and in the calf is right. It shouldn't feel sharp.",
    time: "18:40",
  },
];

function now() {
  return new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
}

export default function Messages() {
  const [params] = useSearchParams();
  const [items, setItems] = useState<Item[]>(() =>
    params.get("concern") ? [...HISTORY, { kind: "day", label: "Today" }, { kind: "prompt" }] : HISTORY,
  );
  const [draft, setDraft] = useState("");
  const [emergency, setEmergency] = useState<string | null>(null);
  const [composerHeight, setComposerHeight] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const composerRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // While the prompt is open, typed text goes to Vesela as the concern itself ("Something else").
  const asking = items.some((i) => i.kind === "prompt");

  // The composer floats above the tab bar; the thread clears it.
  useLayoutEffect(() => {
    const el = composerRef.current;
    if (!el) return;
    const update = () => setComposerHeight(Math.ceil(el.getBoundingClientRect().height));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Keep the newest message in view.
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [items, composerHeight]);

  /** Sends the concern card and flags the physio. The prompt goes away once something is sent. */
  function sendConcern(text: string, urgent: boolean) {
    setItems((prev) => [
      ...prev.filter((i) => i.kind !== "prompt"),
      { kind: "concern", text, urgent, time: now() },
      {
        kind: "note",
        text: urgent
          ? "Vesela has been told and it's marked urgent."
          : "Vesela has been told. She usually replies within one working day. You can add a note below.",
      },
    ]);
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    if (asking) sendConcern(text, false);
    else setItems((prev) => [...prev, { kind: "message", from: "me", text, time: now() }]);
    setDraft("");
  }

  return (
    <main className="relative flex flex-1 flex-col">
      <header className="flex shrink-0 items-center gap-12 px-16 pt-8 pb-12">
        <span
          aria-hidden="true"
          className="flex size-48 shrink-0 items-center justify-center rounded-full bg-fill-subtle text-subtitle text-text-primary"
        >
          V
        </span>
        <div className="flex flex-col">
          <h1 className="text-title text-text-primary">Vesela</h1>
          <p className="text-body-small text-text-secondary">Your physiotherapist</p>
        </div>
      </header>

      {/* Always here, always quiet: the way out of the chat when it can't wait. Prototype: a plain button
          with a pressed state, it never dials (the real app would use a tel: link). */}
      <button
        type="button"
        className="flex h-48 shrink-0 items-center justify-center gap-8 border-y border-border-divider bg-surface-card text-body text-text-primary active:bg-fill-subtle"
      >
        <Icon icon={Phone} size={18} className="text-feedback-error" />
        Emergency? <span className="text-body-emphasized">Call 112</span>
      </button>

      <div
        ref={scrollRef}
        className="flex flex-1 flex-col gap-12 overflow-y-auto px-16 pt-16"
        style={{ paddingBottom: composerHeight + 16 }}
      >
        {items.map((item, i) => {
          switch (item.kind) {
            case "day":
              return (
                <p key={i} className="pt-8 text-center text-label text-text-secondary">
                  {item.label}
                </p>
              );
            case "note":
              return (
                <p key={i} className="px-16 text-center text-body-small text-pretty text-text-secondary">
                  {item.text}
                </p>
              );
            case "message":
              return <Bubble key={i} {...item} />;
            case "concern":
              return <ConcernCard key={i} {...item} />;
            case "prompt":
              return (
                <Prompt
                  key={i}
                  onConcern={(text) => sendConcern(text, false)}
                  onRedFlag={(flag) => {
                    sendConcern(flag.label, true);
                    setEmergency(flag.reason);
                  }}
                  onSomethingElse={() => inputRef.current?.focus()}
                />
              );
          }
        })}
      </div>

      {/* Sits on the screen background above the floating tab bar (16 + 64 + 16 = 96). */}
      <form
        ref={composerRef}
        onSubmit={onSubmit}
        className="absolute inset-x-0 bottom-0 z-15 flex items-center gap-8 bg-bg-screen px-16 pt-8 pb-96"
      >
        <label className="sr-only" htmlFor="message-draft">
          Message to Vesela
        </label>
        <input
          ref={inputRef}
          id="message-draft"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={asking ? "Tell Vesela what feels wrong" : "Write to Vesela"}
          autoComplete="off"
          className="h-56 min-w-0 flex-1 rounded-full border border-border-subtle bg-surface-card px-24 text-body text-text-primary placeholder:text-text-secondary"
        />
        <button
          type="submit"
          disabled={!draft.trim()}
          aria-label="Send"
          className="flex size-56 shrink-0 items-center justify-center rounded-full bg-action-primary text-text-inverse active:bg-action-primary-pressed disabled:opacity-40"
        >
          <Icon icon={SendHorizontal} />
        </button>
      </form>

      <TabBarWithMessages active="messages" todayHref="/patient/messaging" messagesHref="/patient/messaging/chat" />

      {emergency && <EmergencySheet reason={emergency} onClose={() => setEmergency(null)} />}
    </main>
  );
}

function Bubble({ from, text, time }: { from: "physio" | "me"; text: string; time: string }) {
  const mine = from === "me";
  return (
    <div className={`flex max-w-[85%] flex-col gap-4 ${mine ? "items-end self-end" : "items-start self-start"}`}>
      <p
        className={`rounded-lg px-16 py-12 text-body text-text-primary ${
          mine ? "rounded-br-sm bg-fill-subtle" : "rounded-bl-sm border border-border-subtle bg-surface-card"
        }`}
      >
        {text}
      </p>
      <span className="px-4 text-body-small text-text-secondary">{time}</span>
    </div>
  );
}

/** What the physio receives: a structured card, readable at a glance. Only the mark is red. */
function ConcernCard({ text, urgent, time }: { text: string; urgent: boolean; time: string }) {
  return (
    <div className="flex max-w-[85%] flex-col items-end gap-4 self-end">
      <div className="flex w-full gap-12 rounded-lg bg-surface-card p-16 ring-1 ring-feedback-error-border ring-inset">
        <span className="flex size-40 shrink-0 items-center justify-center rounded-full bg-feedback-error-bg text-feedback-error">
          <Icon icon={CircleAlert} />
        </span>
        <div className="flex min-w-0 flex-col gap-4">
          <p className="text-body-small text-text-secondary">Something feels wrong</p>
          <p className="text-body-emphasized text-pretty text-text-primary">{text}</p>
        </div>
      </div>
      <span className="flex items-center gap-4 px-4 text-body-small text-text-secondary">
        <Icon icon={Check} size={16} />
        {urgent ? `Sent to Vesela, urgent · ${time}` : `Sent to Vesela · ${time}`}
      </span>
    </div>
  );
}

const chip =
  "inline-flex min-h-48 items-center gap-8 rounded-full border bg-surface-card px-16 py-8 text-left text-body text-text-primary active:bg-fill-subtle";

function Prompt({
  onConcern,
  onRedFlag,
  onSomethingElse,
}: {
  onConcern: (text: string) => void;
  onRedFlag: (flag: (typeof RED_FLAGS)[number]) => void;
  onSomethingElse: () => void;
}) {
  return (
    <section
      aria-labelledby="concern-title"
      className="flex flex-col gap-16 rounded-lg border border-border-subtle bg-surface-card p-16"
    >
      <div className="flex flex-col gap-4">
        <h2 id="concern-title" className="text-subtitle text-text-primary">
          What feels wrong?
        </h2>
        <p className="text-body text-text-secondary">Tap one and Vesela is told straight away.</p>
      </div>
      <div className="flex flex-wrap gap-8">
        {CONCERNS.map((c) => (
          <button key={c} type="button" onClick={() => onConcern(c)} className={`${chip} border-border-subtle`}>
            {c}
          </button>
        ))}
        <button type="button" onClick={onSomethingElse} className={`${chip} border-border-subtle`}>
          Something else
        </button>
      </div>
      <div className="flex flex-col gap-8 border-t border-border-divider pt-16">
        <p className="text-label text-text-secondary">Needs help now</p>
        <div className="flex flex-wrap gap-8">
          {RED_FLAGS.map((f) => (
            <button
              key={f.label}
              type="button"
              onClick={() => onRedFlag(f)}
              className={`${chip} border-feedback-error-border`}
            >
              <Icon icon={CircleAlert} size={18} className="shrink-0 text-feedback-error" />
              {f.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
