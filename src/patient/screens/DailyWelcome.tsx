import { useRef } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { AuroraBackground } from "../../components/AuroraBackground";
import { Button } from "../../components/Button";
import { MilestoneCard } from "../../components/MilestoneCard";
import { ProgressRing } from "../../components/ProgressRing";
import { TopographyBackground } from "../../components/TopographyBackground";

/**
 * Patient app, S1 "daily welcome": the first screen the patient sees.
 * Trial: contour lines ripple out from the progress ring over the aurora. `?bg=aurora` shows the
 * aurora alone, to compare.
 */
export default function DailyWelcome() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const topography = params.get("bg") !== "aurora";
  const ringRef = useRef<HTMLDivElement>(null);
  return (
    <main className="relative isolate flex flex-1 flex-col">
      {/* Same aurora as Quick check; in the desktop phone frame it bleeds up under the status bar. */}
      <AuroraBackground className="min-[600px]:-top-44" />
      {topography && <TopographyBackground anchorRef={ringRef} className="text-deep-green-300 min-[600px]:-top-44" />}
      {/* Greeting at the top, the button alone at the bottom, and between them one group: the week ring
          (the hero, 330px, narrower on a small phone) with the milestone card right under it. Centred in
          the space between; my-auto drops to 0 when it has to scroll. */}
      <div className="relative flex flex-1 flex-col items-center gap-24 overflow-y-auto px-16 pt-24 pb-12">
        <h1 className="w-full text-headline text-text-primary">Good morning, Iva!</h1>
        <div className="my-auto flex w-full flex-col items-center gap-8">
          <div ref={ringRef} className="w-full max-w-[330px]">
            <ProgressRing percent={60} label="of this week" contours={topography} className="w-full" />
          </div>
          <div className="relative w-full">
            {/* Glows of its own behind the card, like the aurora's: the thin contour lines alone give the frost
                nothing to pick up, so it read as a plain white card. Two of different strength (stronger low
                left, lighter top right), so the frost shows a soft gradient across the card, not a flat tint.
                Clipped to its own box, which ends with the scroll area's bottom padding (-bottom-12 = pb-12), so it
                never adds scroll. Each glow fades to nothing at its own box edge and stays inside the clip (only the
                screen's left edge cuts one), so no straight edge shows; the bottom fade is a safety net. */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-x-16 -top-48 -bottom-12 overflow-hidden [mask-image:linear-gradient(to_bottom,black_calc(100%-24px),transparent)]"
            >
              <div
                className="absolute top-1/4 -left-1/6 h-3/4 w-3/4"
                style={{ background: "radial-gradient(closest-side, var(--color-dial-green-300), transparent)" }}
              />
              <div
                className="absolute top-0 right-0 h-3/4 w-2/3 opacity-80"
                style={{ background: "radial-gradient(closest-side, var(--color-dial-green-200), transparent)" }}
              />
            </div>
            <MilestoneCard
              eyebrow="Your recovery towards your"
              title="1st milestone"
              percent={33}
              working="Walk without crutches"
              frosted
            />
          </div>
        </div>
      </div>
      <div className="relative px-16 pb-24 pt-8">
        <Button onClick={() => navigate("/patient/session-flow")}>Check today's plan</Button>
      </div>
    </main>
  );
}
