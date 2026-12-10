/**
 * Segmented progress bar from the session flow reference (".segs"/".seg").
 * "light" sits on surface-card (progress-done / progress-upcoming).
 * "dark" sits on surface-emphasis (text-inverse at full and reduced opacity).
 */
export function SegmentBar({
  done,
  total,
  tone = "light",
  className = "",
}: {
  done: number;
  total: number;
  tone?: "light" | "dark";
  className?: string;
}) {
  return (
    <div className={`grid flex-1 grid-flow-col gap-4 ${className}`}>
      {Array.from({ length: total }, (_, i) => (
        <span
          key={i}
          className={`h-4 rounded-full ${
            i < done
              ? tone === "dark"
                ? "bg-text-inverse"
                : "bg-progress-done"
              : tone === "dark"
                ? "bg-text-inverse/35"
                : "bg-progress-upcoming"
          }`}
        />
      ))}
    </div>
  );
}
