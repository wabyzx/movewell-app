/** Target card from Figma "Target card": a small label over a large value ("Your target / Do 8 reps"). */
export function TargetCard({ label = "Your target", value }: { label?: string; value: string }) {
  return (
    <div className="flex w-full flex-col gap-4 rounded-md border border-border-subtle bg-surface-card p-16 shadow-card">
      <span className="text-body-small text-text-secondary">{label}</span>
      <span className="text-headline text-text-primary">{value}</span>
    </div>
  );
}
