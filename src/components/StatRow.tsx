/** Stat row from Figma "Stat row": three labeled stats with hairline dividers ("3 sets · 8 reps · Your pace rest"). */
export function StatRow({ stats }: { stats: { value: string; label: string }[] }) {
  return (
    <div className="flex w-full items-center rounded-md bg-fill-subtle px-8 py-12">
      {stats.map((s, i) => (
        <div key={s.label} className="flex flex-1 items-center">
          {i > 0 && <span aria-hidden="true" className="h-24 w-px bg-border-subtle" />}
          <div className="flex flex-1 flex-col items-center text-center">
            <span className="text-title text-text-primary">{s.value}</span>
            <span className="text-body-small text-text-secondary">{s.label}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
