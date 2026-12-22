const PER_ROW = 10;

/**
 * Every session she has done, one square each. Nothing here can look like a failure: a missed session is simply not
 * drawn, there's no total and no percent, and the empty squares are only the next ones. The grid grows a row before
 * it's full, so there is always a little room ahead and never a wall of empty squares.
 *
 * Counts from the start of the current milestone, so it stays a few rows tall over months.
 */
export function SessionsDone({ done, today = 0, since }: { done: number; today?: number; since: string }) {
  const rows = Math.max(2, Math.ceil((done + Math.max(today, 1)) / PER_ROW));
  return (
    <section className="flex flex-col gap-16">
      <div className="flex flex-col">
        <h3 className="text-title text-text-primary">Sessions done</h3>
        <p className="text-body text-text-secondary">
          <span className="text-body-emphasized text-text-primary">{done}</span> since {since}
        </p>
      </div>
      <div aria-hidden="true" className="grid grid-cols-10 gap-8">
        {Array.from({ length: rows * PER_ROW }, (_, i) => (
          <span
            key={i}
            className={`aspect-square rounded-sm ${
              i < done ? "bg-progress-done" : i < done + today ? "border-2 border-progress-done" : "bg-fill-subtle"
            }`}
          />
        ))}
      </div>
      {today > 0 && (
        <p className="flex flex-wrap gap-x-16 text-body-small text-text-secondary">
          <span aria-hidden="true" className="flex items-center gap-8">
            <span className="size-12 rounded-[3px] bg-progress-done" />
            Done
          </span>
          <span className="flex items-center gap-8">
            <span aria-hidden="true" className="size-12 rounded-[3px] border-2 border-progress-done" />
            <span className="sr-only">{today}</span> Today
          </span>
        </p>
      )}
    </section>
  );
}
