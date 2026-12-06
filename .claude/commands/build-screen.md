---
description: Build one MoveWell screen from a Figma frame, using our tokens and components
argument-hint: <figma frame link> [patient|physio] [route name]
---

Build this screen from Figma: $ARGUMENTS

1. Read CLAUDE.md again, especially the design system rules and the rules for this app (patient or physio).
2. Get the frame with the Figma MCP: `get_design_context` and `get_screenshot` for the node in the link. If the link has no node-id, ask me for one.
3. List the parts of the screen and say which existing components in `src/components/` you will reuse and which new ones you need. Then build.
4. Build the screen in `src/patient/screens/` or `src/physio/screens/` and add its route in `src/App.tsx`.
   - Only token classes (see CLAUDE.md). No hex values, no arbitrary px font sizes, no `hover:` in the patient app.
   - Flex and grid layout that stretches, no absolute positions copied from Figma (except badges and overlaps, as in Figma).
   - Exact copy from Figma. No long dashes. "consistency", not "adherence".
5. Run `npm run build` and fix any errors.
6. Report back:
   - what you built and the route to open it,
   - every Figma value that wasn't a token and which token you used instead,
   - anything you couldn't match or had to guess.

Build only this screen, then stop.
