import tokens from "../../design-system/tokens.json";

type Tok = { $value: string; $description?: string };

/** Reads tokens.json directly so this page always shows what the code really uses. */
export default function TokensPage() {
  const families = Object.entries(tokens.primitive.color).filter(([, v]) => !("$value" in v));
  const semantic = Object.entries(tokens.semantic.color) as [string, Tok][];
  const type = Object.entries(tokens.typography).filter(([k]) => !k.startsWith("$"));

  return (
    <main className="mx-auto flex max-w-[1200px] flex-col gap-48 p-40">
      <header className="flex flex-col gap-8">
        <h1 className="text-headline">MoveWell tokens</h1>
        <p className="text-body text-text-secondary">
          Generated from design-system/tokens.json. If something here differs from Figma, fix the JSON.
        </p>
      </header>

      <section className="flex flex-col gap-16">
        <h2 className="text-title">Primitives</h2>
        {families.map(([family, steps]) => (
          <div key={family} className="flex flex-col gap-8">
            <span className="text-label">{family}</span>
            <div className="flex flex-wrap gap-8">
              {Object.entries(steps as unknown as Record<string, Tok>)
                .filter(([s]) => !s.startsWith("$"))
                .map(([step, t]) => (
                  <div key={step} className="flex w-[96px] flex-col gap-4">
                    <div
                      className="h-56 rounded-md border border-border-divider"
                      style={{ background: `var(--color-${family}-${step})` }}
                    />
                    <span className="text-body-small">{step}</span>
                    <span className="text-body-small text-text-secondary">{t.$value}</span>
                  </div>
                ))}
            </div>
          </div>
        ))}
      </section>

      <section className="flex flex-col gap-16">
        <h2 className="text-title">Semantic roles</h2>
        <div className="grid grid-cols-3 gap-16">
          {semantic.map(([name, t]) => (
            <div key={name} className="flex items-center gap-12">
              <div
                className="size-48 shrink-0 rounded-md border border-border-divider"
                style={{ background: `var(--color-${name.replace("/", "-")})` }}
              />
              <div className="flex flex-col">
                <span className="text-body-emphasized">{name}</span>
                <span className="text-body-small text-text-secondary">{t.$value}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-16">
        <h2 className="text-title">Type (Sofia Sans)</h2>
        {type.map(([name, s]) => {
          const style = s as { size: number; lineHeight: number };
          return (
            <div key={name} className="flex items-baseline gap-24">
              <span className="w-[200px] shrink-0 text-body-small text-text-secondary">
                {name} {style.size}/{style.lineHeight}
              </span>
              <span className={`text-${name}`}>Добро утро, Iva. Heel slides</span>
            </div>
          );
        })}
      </section>

      <section className="flex flex-col gap-16">
        <h2 className="text-title">Spacing and radius</h2>
        <div className="flex flex-wrap items-end gap-16">
          {tokens.spacing.values.map((v) => (
            <div key={v} className="flex flex-col items-center gap-4">
              <div className="w-16 bg-action-primary" style={{ height: v }} />
              <span className="text-body-small">{v}</span>
            </div>
          ))}
        </div>
        <div className="flex gap-16">
          {Object.keys(tokens.radius).map((r) => (
            <div key={r} className="flex flex-col items-center gap-4">
              <div
                className="size-64 border border-border-strong bg-surface-card"
                style={{ borderRadius: `var(--radius-${r})` }}
              />
              <span className="text-body-small">{r}</span>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}

/* Tailwind only generates classes it can see in the source. The type rows above build
   class names dynamically, so list them here once:
   text-display text-headline text-title-large text-title text-subtitle text-body
   text-body-emphasized text-body-small text-label */
