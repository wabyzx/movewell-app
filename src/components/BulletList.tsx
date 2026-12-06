/** Bullet list from Figma "Bullet list": Dot (key points) or Dash (common mistakes). */
export function BulletList({ items, variant = "dot" }: { items: string[]; variant?: "dot" | "dash" }) {
  return (
    <ul className="flex w-full flex-col gap-12">
      {items.map((item, i) => (
        <li key={i} className="flex gap-8">
          <span aria-hidden="true" className="flex h-24 w-16 shrink-0 items-center justify-center">
            {variant === "dot" ? (
              <span className="size-6 rounded-full bg-text-secondary" />
            ) : (
              <span className="h-2 w-8 rounded-full bg-text-secondary" />
            )}
          </span>
          <span className="text-body text-text-primary">{item}</span>
        </li>
      ))}
    </ul>
  );
}
