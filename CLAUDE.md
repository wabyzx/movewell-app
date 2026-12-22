# MoveWell: coded screens

Course project (Telerik Academy UI/UX Upskill, team Overthinkers). MoveWell Medical is a physio and rehab platform for a chain of 8 clinics in Bulgaria: a **patient app** (mobile) and a **physio workspace** (desktop, tablet friendly). Figma is the source of truth for design; this repo turns those designs into working screens.

Personas: Iva (patient, 38, knee surgery), Georgi (patient 60+, post-surgery, not confident with apps), Vesela (physiotherapist, 15 patients a day).

## Stack
Vite + React 19 + TypeScript + Tailwind CSS v4 + React Router. Icons: lucide-react. Fonts: **Mont** for headings, numbers, labels and buttons (Fontfabric, trial file, see "Fonts" below) and **IBM Plex Sans** for reading text (@fontsource, free, Cyrillic included).

```
npm install      # once
npm run dev      # local preview at http://localhost:5173
npm run build    # type check + production build
```

## Where things are
- `design-system/tokens.json`: **all design tokens.** The only place colors, type, spacing, radius and shadows are defined.
- `src/styles/tokens.css`: generated from tokens.json by `npm run tokens` (runs before dev/build). Never edit it by hand.
- `src/components/`: shared components (Button, Icon). Add new shared ones here, one file each.
- `src/patient/`: patient app. `PatientShell.tsx` is the phone frame, screens go in `screens/`.
- `src/physio/`: physio workspace. Deliberately empty for now (see "Physio workspace" below).
- `/tokens` route: live preview of every token. Check it after changing tokens.json.
- Specs and wireframes live one folder up (`../movewell-screens-v2.md`, `../palette-test/green-tonal/`, `../wireframes-round2/`) when working on Zarko's machine. They are not in this repo.

## Design system rules (follow every time)
1. **Tokens only.** Never write a hex value, px font size or arbitrary color in a component. Use the Tailwind classes generated from tokens. Tailwind's default palette is switched off on purpose, so `bg-gray-100` or `text-blue-500` will not work.
2. **Semantic roles, not primitives**, in components. Class names mirror Figma variable names, slash becomes dash:
   - `bg-bg-screen`, `bg-surface-card`, `bg-surface-emphasis`, `bg-surface-emphasis-secondary`
   - `text-text-primary`, `text-text-secondary`, `text-text-inverse`
   - `border-border-subtle`, `border-border-divider`, `border-border-strong`
   - `bg-action-primary`, `active:bg-action-primary-pressed`
   - `bg-progress-done`, `bg-progress-upcoming`, `bg-state-now`, `bg-state-now-tint`, `bg-fill-subtle`
   - `bg-overlay-scrim/50` behind sheets: black, so it dims in light and dark (never `bg-text-primary/..`, which turns light in dark mode)
   - `text-feedback-error-text`, `bg-feedback-error-bg`, `border-feedback-error-border` (same pattern for success, warning, info)
3. **Spacing is in pixels, matching Figma:** `p-16` = 16px, `gap-8` = 8px, `h-56` = 56px. Use the 8px scale: 2, 4, 8, 12, 16, 24, 32, 40, 48, 56, 64, 72, 80, 88, 120.
4. **Radius:** `rounded-sm` 8, `rounded-md` 12, `rounded-lg` 16, `rounded-full`. Nothing else. **Shadow:** `shadow-card` only.
   - **Cards, radius by role:** content containers (week card, tip list, exercise list, milestone card) are `rounded-lg`; tappable answer cards (`OptionCard`) are `rounded-md`. Both come from Figma, so the mix is on purpose.
   - **Cards, material by background:** on a plain screen a card is solid: `bg-surface-card` + `border border-border-subtle`. On a screen with `AuroraBackground` (Quick check, Daily welcome) it is frosted: `bg-surface-card/75 backdrop-blur-xl shadow-card`, no outline, so the glow tints through (`OptionCard` always, `MilestoneCard frosted`). Never mix the two materials on one screen.
5. **Type:** one class sets font, size, line height and weight. Minor third scale (1.2) on a 16 base, line heights on the 4px grid.
   - Mont Bold 700: `text-display-hero` 80/88 (the progress ring's number only), `text-display-large` 64/72, `text-display` 48/56, `text-headline` 28/36, `text-title-large` 24/32, `text-title` 20/28, `text-subtitle` 18/24, `text-button` 16/24 (Button only). Large sizes have slight negative tracking, set in the token.
   - Mont SemiBold 600: `text-label` 14/20 (chips, tabs, times). Mont's 600 is light, so never use it for headings or white text on green.
   - IBM Plex Sans: `text-body-large` 20/28 regular, `text-body` 16/24 regular, `text-body-emphasized` 16/24 SemiBold 600 (bold words in reading text, not buttons), `text-body-small` 14/20 regular.
   - Never set `font-*` or a font family in a component: the text style carries it. Body text never under 16. Nothing under 14.
6. **Contrast:** text at least 4.5:1. `text-secondary` is Graphite 700 because 600 fails on the screen background. `border-strong` (Graphite 500) is for borders and icons only. `state/now` is a fill only, never text or thin lines. Warning text uses `feedback-warning-text`, never the yellow base.
7. **Color meaning:** one bold element per screen (`surface-emphasis` or `action-primary`). One exception, the session cards on Today: the first open session is `surface-emphasis` (deep green), every other open session is `surface-emphasis-secondary` (Dial green 600, white text 4.89:1), so they read as one family in two strengths. Don't use `surface-emphasis-secondary` anywhere else. `state/now` only means "active right now"; done states use `progress-done`. **Red is only for pain, red flags and "don't do this" marks** (e.g. the red X on an exercise's Common mistakes), never decorative. Only the mark is red, its text stays `text-primary`.
8. **Icons:** always through `<Icon icon={...} />` from `src/components/Icon.tsx`. Back is `ChevronLeft`. The Help FAB uses a medical cross. Icons on dark fills sit inside `text-text-inverse`. **No chevrons inside buttons** (no `ChevronRight` as a Button's `trailing`); chevrons belong only on tappable rows and cards.

## Patient app rules
- Mobile only. 390 design width, works from 360 to 430. Grid: 4 columns, 16px margins (`px-16`), 8px gutters.
- **No hover styles.** Pressed is the only feedback: use `active:` classes, never `hover:`.
- Touch targets at least 48px. One primary action per screen.
- Screens: top bar, scrolling content, fixed bottom bar where the design has one. Structure every screen as `<main className="flex flex-1 flex-col">` with ONE scrolling area (`flex-1 overflow-y-auto`) and the bottom bar as its sibling. Never use `position: fixed` or `h-screen`/`min-h-dvh` inside a screen: PatientShell shows the app in a 390x844 phone frame on desktop (full screen on a phone) and only the scrolling area may scroll. Elements stretch to full width (`w-full`), no fixed widths except icons, dots and the FAB.
- Exercise screen (`/patient/session-flow/exercise/:slug`): a full screen, never a sheet, with two modes.
  - Both videos: tap shows the controls over the video dimmed with `bg-overlay-scrim/60`. Plain white icons, no circles behind them: Play / Pause in the middle; near the bottom a row with the elapsed time left and the length, CC and Full screen right, over a progress bar with a dot; the block is inset from the video edges (12, or 24 in full screen). They fade out after 3 s while playing and stay up while paused. Captions hide while the controls are up; CC on shows a short line under the icon. No sound button. Both videos have full screen (landscape).
  - **Learn** (before the first set): light, top bar with back and the exercise name. The demo is framed (inset, `rounded-lg`) and scrolls with the content like any card. It always shows a "Demo" label, starts from a "Play demo" pill, plays once (never loops, thin progress line while the controls are hidden) and ends on "Watch again". "Start exercise" stays the one primary action; in the demo's full screen it comes along top right (fading with the controls) and swaps straight to the focus video, still in full screen (the phone stays landscape).
  - **Doing** (a set is running): the screen goes dark. Same top bar with ✕ (back to Learn), scrolling away with the content. The full-width guide video loops and is clean until tapped. Under it the set progress ("Set 1 of 3" + segment bar), the same sets / reps / hold card as in Learn, Key points and Common mistakes; no rep counting. Bottom: "It hurts" (Button `pain`, 1/3 width, soft red, no alarm icon) and "Set done" (primary, 2/3 width), which opens the confirm reps sheet.
  - **Full screen** (from the focus video): landscape, the video fills it with nothing fixed on top. A tap shows everything together over the dimmed video: name + the same set progress top left, It hurts + Set done top right, Play / Pause in the middle, the time row with CC and Exit full screen at the bottom.
- Pain question: always `PainScreen` (the orb design), never a second version. The pain report (`/patient/pain-report`, from "It hurts") and step 1 of the check-in use it.
- Check-in after every session (`/patient/session-flow/check-in/:sessionId`, from "Finish session" and "Complete session"): step 1 pain, step 2 "How hard was it?". Nothing is chosen in advance, and the three efforts share one neutral look so none reads as the right answer. Closing it skips it, the session stays done.
- Doing mode (P04) and the reps sheet (P04b) are dark: the screen's `<main>` gets `data-theme="dark"` and the whole phone, status bar included, follows (values still to be copied from Figma, see `src/styles/index.css`).

## Physio workspace: direction NOT final
The tokens and rules above come from the patient app. The physio UI direction (navigation, layout, color use) has not been decided. Do not assume a sidebar, top nav, grid or color treatment, and do not build physio screens unless Zarko asks for a specific one.
- Latest exploration: Figma page **"Different nav systems"** (Maria's side nav and top nav options, dark rail variants D1 to D4, tablet frames, and "Zarko-Physio screens · prototype import · 3 Dec"). Ask which frame or option to follow.
- Physio frames use their own Figma variables (e.g. Text/body, Text/caption, Bg/navigation, Bg/emphasis, Bg/action, Border/divider-main, an Orange scale, Category/*). Read them with `get_variable_defs` on the frame. Where one matches a token in tokens.json, use the token. Where it doesn't (or the value differs, e.g. Red/50 and Yellow/50 in physio frames differ from the palette), list it and ask before adding anything to tokens.json.
- Known so far, still open: desktop first and tablet friendly; it must be fast and precise for someone seeing 15 patients a day, with red flags first.

## Product rules (copy and content)
- The physio sets the plan and its limits. AI adjusts the daily dose only within them, and always shows why. Anything that looks like a medical decision stays with the physio. AI never talks about the diagnosis.
- Say **"consistency"**, never "adherence".
- No long dashes (em dashes) in UI copy. Use a comma, colon or full stop.
- Calm, gentle, plain language for patients. Some are older, in pain or anxious.
- Use the exact copy from the spec or Figma. Content the physio sets (key points, mistakes, doses) is shown as realistic sample copy. Never ship wireframe copy, [bracket] placeholders or wireframe UI (grey fills, black buttons): rebuild with our tokens and components.
- Bulgarian copy: set `lang="bg"` on the element so Mont and IBM Plex Sans use Bulgarian letterforms (both have them, but only with `lang="bg"`).

## Building a screen from Figma
Patient components live on the Figma page **Patient Library** (every colour bound to the "Semantic Patient" variables, text styles, shadow/card and material/frosted effect styles), and the patient screens built from them on **Patient Screens**. Figma variable names now match the code names (Figma `surface/card` = class `bg-surface-card`). Component names match `src/components/` (Button, Exercise row = ExerciseRow, and so on).

Use `/build-screen <figma link>`. In short:
1. Read the frame with the Figma MCP (`get_design_context` and `get_screenshot` on the node).
2. Treat the generated code as a reference only. Rebuild it with our tokens, our components and flex/grid layout. Never copy absolute positions or raw hex values.
3. If Figma uses a value that is not a token, use the nearest token and list it in your report.
4. Reuse components from `src/components/`. If a piece repeats (card, row, bar), make it a component there, named like the Figma component.
5. Run `npm run build` to check types, then open the page and compare it with the Figma screenshot.
6. Report what you built and every place you had to guess or deviate.

Do one screen per request, then stop.

## Fonts
- Mont is a **trial** font (Fontfabric's trial licence covers testing only). The file is committed at `src/assets/fonts/MontTrial-Variable.ttf` so the Vercel test link shows it (Zarko's decision, 14 Dec 2026). Keep it there; don't move it into `public/` or duplicate it.
- The link is a test version for teachers and usability tests. Anything public beyond that (portfolio, a shared demo) needs a paid Mont licence, or Mont swapped for a free font in `design-system/tokens.json` only.
- IBM Plex Sans comes from `@fontsource/ibm-plex-sans` (400 and 600), imported in `src/styles/index.css`.

## Git
- Commit after each screen or component with a short message (e.g. "Patient: Today screen S2").
- Never commit `node_modules`, `dist` or `.env` files.
