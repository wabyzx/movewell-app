// Turns design-system/tokens.json into src/styles/tokens.css (Tailwind v4 @theme).
// Uses @theme static so every token exists as a CSS variable (needed for dark mode and the /tokens page).
// Runs automatically before `npm run dev` and `npm run build`. Never edit tokens.css by hand.
import { readFileSync, writeFileSync } from "node:fs";

const src = new URL("../design-system/tokens.json", import.meta.url);
const out = new URL("../src/styles/tokens.css", import.meta.url);
const t = JSON.parse(readFileSync(src, "utf8"));

const lines = [];
const add = (s = "") => lines.push(s);
const rem = (px) => `${px / 16}rem`;

// Primitive colors: --color-<family>-<step>
const prim = t.primitive.color;
const primVar = {}; // "graphite.50" -> "--color-graphite-50"
for (const [family, steps] of Object.entries(prim)) {
  if (steps.$value) {
    primVar[family] = `--color-${family}`;
    continue;
  }
  for (const step of Object.keys(steps)) {
    if (step.startsWith("$")) continue;
    primVar[`${family}.${step}`] = `--color-${family}-${step}`;
  }
}
const resolve = (v) => {
  const m = /^\{(.+)\}$/.exec(v);
  if (!m) return v;
  if (!primVar[m[1]]) throw new Error(`Unknown token reference ${v}`);
  return `var(${primVar[m[1]]})`;
};

add("/* AUTO-GENERATED from design-system/tokens.json by scripts/build-tokens.mjs. Do not edit. */");
add("");
add("@theme static {");
add("  /* Only our tokens exist: Tailwind's default palette, radii, shadows and text sizes are removed */");
add("  --color-*: initial;");
add("  --radius-*: initial;");
add("  --shadow-*: initial;");
add("  --text-*: initial;");
add("");
const fam = t.typography.families;
add(`  --font-sans: ${fam.body};`);
add(`  --font-heading: ${fam.heading};`);
add(`  --font-body: ${fam.body};`);
add("  /* 1 spacing unit = 1px, so p-16 is 16px and gap-8 is 8px (same numbers as Figma) */");
add("  --spacing: 1px;");
add("");
add("  /* Primitives (do not use directly in components; use the semantic roles below) */");
for (const [family, steps] of Object.entries(prim)) {
  if (steps.$value) {
    add(`  --color-${family}: ${steps.$value};`);
    continue;
  }
  for (const [step, tok] of Object.entries(steps)) {
    if (step.startsWith("$")) continue;
    add(`  --color-${family}-${step}: ${tok.$value};`);
  }
}
add("");
add("  /* Semantic roles. Figma name 'bg/screen' becomes --color-bg-screen, class bg-bg-screen */");
for (const [name, tok] of Object.entries(t.semantic.color)) {
  add(`  --color-${name.replace("/", "-")}: ${resolve(tok.$value)};`);
}
add("");
add("  /* Radius */");
for (const [k, tok] of Object.entries(t.radius)) add(`  --radius-${k}: ${tok.$value};`);
add("");
add("  /* Shadow */");
for (const [k, tok] of Object.entries(t.shadow)) add(`  --shadow-${k}: ${tok.$value};`);
add("");
add("  /* Text styles: class text-<name> sets size, line height and weight together */");
for (const [k, s] of Object.entries(t.typography)) {
  if (k.startsWith("$") || k === "families") continue;
  add(`  --text-${k}: ${rem(s.size)};`);
  add(`  --text-${k}--line-height: ${rem(s.lineHeight)};`);
  add(`  --text-${k}--font-weight: ${s.weight};`);
  if (s.letterSpacing) add(`  --text-${k}--letter-spacing: ${typeof s.letterSpacing === "number" ? `${s.letterSpacing}px` : s.letterSpacing};`);
}
add("}");
add("");
add("/* Each text style also sets its family (Tailwind's text-* utility can't carry a font family) */");
add("@layer utilities {");
for (const [k, s] of Object.entries(t.typography)) {
  if (k.startsWith("$") || k === "families") continue;
  add(`  .text-${k} { font-family: var(--font-${s.family}); }`);
}
add("}");
add("");
add("/* Layout grid values for the two apps */");
add(":root {");
for (const [app, vals] of Object.entries(t.layout)) {
  for (const [k, v] of Object.entries(vals)) add(`  --${app}-${k}: ${k === "columns" ? v : `${v}px`};`);
}
add("}");
add("");

writeFileSync(out, lines.join("\n"));
console.log(`tokens.css written (${lines.length} lines)`);
