import { Outlet } from "react-router";
import { BatteryFull, Signal, Wifi } from "lucide-react";
import { Icon } from "../components/Icon";

/**
 * Patient app frame.
 * - On a phone (narrow screen): the app fills the screen, as it would when installed.
 * - On a desktop browser (from 600px wide): the app sits in a 390 x 844 phone frame,
 *   like the Figma frames, with a fake status bar. Only the screen inside scrolls,
 *   so bottom bars (tab bar, Start session) stay pinned to the bottom of the phone.
 * Screens should be: <main className="flex flex-1 flex-col"> with one scrolling area
 * (flex-1 overflow-y-auto) and any bottom bar as its sibling.
 */
export default function PatientShell() {
  return (
    <div className="flex h-dvh w-full items-center justify-center bg-graphite-200 min-[600px]:p-24">
      <div className="phone flex h-full w-full flex-col overflow-hidden bg-bg-screen min-[600px]:h-[min(844px,calc(100dvh-48px))] min-[600px]:w-[390px] min-[600px]:rounded-[44px] min-[600px]:shadow-[0_0_0_10px_var(--color-graphite-900),0_24px_64px_rgb(42_45_47/0.35)]">
        {/* relative z-10: stays above a screen background that bleeds up under it (AuroraBackground). */}
        <div className="status-bar relative z-10 hidden h-44 shrink-0 items-center justify-between px-24 text-text-primary min-[600px]:flex">
          <span className="text-body-emphasized">9:41</span>
          <span className="flex items-center gap-4">
            <Icon icon={Signal} size={16} />
            <Icon icon={Wifi} size={16} />
            <Icon icon={BatteryFull} size={24} />
          </span>
        </div>
        <div className="relative flex min-h-0 flex-1 flex-col">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
