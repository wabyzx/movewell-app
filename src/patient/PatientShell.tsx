import { Outlet } from "react-router";

/**
 * Patient app frame: mobile only, 390 design width, responsive 360 to 430.
 * Grid: 4 columns, 16px margins, 8px gutters. Screens fill the width inside the margins.
 * On a desktop browser it shows centred at phone width so it reads like the Figma frames.
 */
export default function PatientShell() {
  return (
    <div className="min-h-dvh bg-graphite-200">
      <div className="mx-auto flex min-h-dvh w-full min-w-[360px] max-w-[430px] flex-col bg-bg-screen">
        <Outlet />
      </div>
    </div>
  );
}
