/** Stat row: three labeled stats with hairline dividers ("3 sets · 8 reps · 2 s hold"). */
export function StatRow({ stats }: { stats: { value: string; label: string }[] }) {
  return (
    <div className="flex w-full items-center rounded-lg border border-border-subtle bg-surface-card px-8 py-12">
      {stats.map((s, i) => (
        <div key={s.label} className="flex flex-1 items-center">
          {i > 0 && <span aria-hidden="true" className="h-32 w-px bg-border-divider" />}
          <div className="flex flex-1 flex-col items-center text-center">
            <span className="text-title text-text-primary">{s.value}</span>
            <span className="text-body-small text-text-secondary">{s.label}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
