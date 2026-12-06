import { Outlet } from "react-router";

/**
 * Physio workspace frame: desktop first, tablet friendly.
 * The physio UI direction (navigation, layout, colors) is NOT final, so this shell is
 * deliberately empty: no sidebar, no top nav. The latest exploration is the Figma page
 * "Different nav systems". Add navigation here only once the team has picked a direction.
 */
export default function PhysioShell() {
  return (
    <div className="min-h-dvh">
      <Outlet />
    </div>
  );
}
