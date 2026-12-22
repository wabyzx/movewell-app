import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { BottomTabBar } from "../../components/BottomTabBar";
import { Button } from "../../components/Button";
import { MapView, type MapHandle } from "../progress/MapView";
import { MilestoneRow, TopBar } from "../progress/parts";
import { CURRENT_MILESTONE, CURRENT_STEP, findStop, sessionCount, SINCE, WEEKS } from "../progress/recovery";
import { HOME_LABEL, STRIP, StopLayer, useStop, type StopHandle } from "../progress/StopLayer";
import { SessionsDone } from "../progress/SessionsDone";
import { ThenAndNow } from "../progress/ThenAndNow";
import { WeekFeel } from "../progress/WeekFeel";

const TODAY = "/patient/session-flow";
const BOX = "rounded-lg border border-border-subtle bg-surface-card";
/** How low "now" sits in the visible path, so what shows is mostly the way ahead. */
const AT_NOW = 0.72;
/** What the button at the bottom covers of the big path. */
const BUTTON_COVER = 92;

/**
 * Patient app, Progress tab. The main screen holds what matters: where she is on the path, the milestone,
 * the week, and a BOX for anything that comes later. Plain scrolling.
 *
 * A tap on a step or a milestone opens it over the path (StopLayer); a tap anywhere else on the map grows
 * the path to the whole screen, to move around in. Ways back, each with one meaning:
 * - the chevron in the top bar: one level up. "Your path" goes to "Your progress", "Your progress" to Today.
 * - "Back to your progress": the same as the chevron on "Your path", in words and within thumb reach.
 * - the arrow on an open step: puts it back into the path.
 *
 * Prototype states: ?week=hard, ?stop=<id from recovery.ts>.
 */
export default function Progress() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const week = params.get("week") === "hard" ? "hard" : "good";
  const [stop, setStop] = useStop();
  const main = useRef<HTMLElement>(null);
  const page = useRef<HTMLDivElement>(null);
  const milestone = useRef<HTMLDivElement>(null);
  const map = useRef<MapHandle>(null);
  const layer = useRef<StopHandle>(null);
  /** The path fills the screen. */
  const [full, setFull] = useState(false);
  /** Past the map the status bar and the title sit on the light page. */
  const [light, setLight] = useState(false);
  const still = useRef(stop !== undefined);
  /** What was tapped to open the stop, when it isn't its spot on the path, and where the page was. */
  const from = useRef<Element | null>(null);
  const scrolled = useRef(0);

  /** Height of the map window once it has its new size. */
  const heightOf = (f: boolean) => (f ? (page.current?.clientHeight ?? 0) : 448);
  /** What an open stop covers of the map window, so the stop stays in the strip above it. */
  const covered = (f: boolean) => heightOf(f) - STRIP - ((page.current?.clientHeight ?? 0) - (main.current?.clientHeight ?? 0));
  const toNow = (f: boolean) =>
    map.current?.show(CURRENT_STEP, { at: AT_NOW, bottom: f ? BUTTON_COVER : 40, height: heightOf(f), smooth: true });

  const open = (id: string, tapped?: Element | null) => {
    from.current = tapped ?? null;
    still.current = false;
    if (!full && !stop) {
      scrolled.current = page.current?.scrollTop ?? 0;
      page.current?.scrollTo({ top: 0, behavior: "smooth" });
    }
    setStop(id);
    map.current?.show(findStop(id)!, { at: 0.62, bottom: covered(full), height: heightOf(full), smooth: true });
  };
  const grow = () => {
    page.current?.scrollTo({ top: 0 });
    setFull(true);
    toNow(true);
  };
  /** The main screen, from anywhere, as she left it. */
  const home = () => {
    setStop(null);
    setFull(false);
    toNow(false);
    if (scrolled.current) page.current?.scrollTo({ top: scrolled.current, behavior: "smooth" });
    scrolled.current = 0;
  };
  useEffect(() => {
    // Back from an exercise: the step is still open, the map waits behind it at the same place.
    if (stop) map.current?.show(stop, { at: 0.62, bottom: covered(false), height: heightOf(false) });
  }, []);

  const deeper = full || stop !== undefined;
  return (
    <main ref={main} data-status={light ? undefined : "inverse"} className="relative isolate flex flex-1 flex-col">
      <div
        ref={page}
        onScroll={(e) => setLight(e.currentTarget.scrollTop > 300)}
        className={`absolute inset-0 min-[600px]:-top-44 ${deeper ? "overflow-hidden" : "overflow-y-auto"}`}
      >
        <div
          className={`relative transition-[height] duration-500 ease-out-expo motion-reduce:transition-none min-[600px]:mt-44 ${
            full ? "h-full min-[600px]:h-[calc(100%-44px)]" : "h-[448px] min-[600px]:h-[404px]"
          }`}
        >
          <MapView
            ref={map}
            still={!full}
            startAt={AT_NOW}
            bottom={full ? BUTTON_COVER : 40}
            selected={stop?.id}
            onSelect={open}
            onLand={full ? undefined : grow}
            onNow={full && !stop ? () => toNow(true) : undefined}
          />
          {!full && (
            // A tap anywhere on the map opens it. This is the same thing for a screen reader.
            <button type="button" onClick={grow} className="sr-only">
              See the whole path
            </button>
          )}
        </div>
        <div
          inert={deeper}
          className={`relative z-10 -mt-40 flex flex-col gap-16 px-16 pb-120 transition-opacity duration-200 ${full ? "opacity-0" : ""}`}
        >
          <div ref={milestone} className={`${BOX} overflow-hidden`}>
            <MilestoneRow onOpen={() => open(CURRENT_MILESTONE.id, milestone.current)} className="p-16" />
          </div>
          <div className={`${BOX} overflow-hidden p-16 pt-8`}>
            <WeekFeel
              key={week}
              weeks={WEEKS[week]}
              action={
                <Button variant="text" className="-my-12 -mr-8" onClick={() => navigate("/patient/messaging/chat")}>
                  Write to Vesela
                </Button>
              }
            />
          </div>
          <div className={`${BOX} p-16`}>
            <SessionsDone {...sessionCount(WEEKS[week])} since={SINCE} />
          </div>
          <div className={`${BOX} p-16`}>
            <ThenAndNow />
          </div>
          {/* More about her progress goes here, each in a BOX of its own. */}
        </div>
      </div>

      {/* Above an open step, so its chevron stays in reach. Taps beside it go through to the strip of path. */}
      <div className={`relative z-40 ${light ? "bg-bg-screen pb-8 before:absolute before:inset-x-0 before:bottom-full before:h-44 before:bg-bg-screen" : "pointer-events-none"}`}>
        {/* The map scrolls under the title here, so the fade stays with the title. */}
        {!light && (
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-72 bg-linear-to-b from-deep-green-900 via-deep-green-900/80 to-transparent backdrop-blur-md [mask-image:linear-gradient(to_bottom,black_70%,transparent)] min-[600px]:-top-44 min-[600px]:h-[116px]"
          />
        )}
        <TopBar
          title={deeper ? "Your path" : "Your progress"}
          light={light}
          backLabel={deeper ? HOME_LABEL : "Back to Today"}
          onBack={() => (!deeper ? navigate(TODAY) : layer.current ? layer.current.home() : home())}
        />
      </div>

      {full ? (
        // Under an open step the same button is on the step itself.
        <div inert={stop !== undefined} className="absolute inset-x-16 bottom-24 z-10">
          <Button variant="secondary" onClick={home}>
            {HOME_LABEL}
          </Button>
        </div>
      ) : (
        <div inert={stop !== undefined}>
          <BottomTabBar active="progress" todayHref={TODAY} messagesHref="/patient/messaging/chat" unread />
        </div>
      )}

      {stop && (
        <StopLayer
          ref={layer}
          stop={stop}
          origin={(id) => main.current?.querySelector(`[data-stop="${id}"] > span`)}
          from={from.current}
          still={still.current}
          onSelect={open}
          // On the big path the map stays where she was looking.
          onMinimize={() => (full ? setStop(null) : home())}
          onHome={home}
        />
      )}
    </main>
  );
}
