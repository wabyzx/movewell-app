# MoveWell app

Coded patient app and physio workspace for MoveWell Medical (Telerik Academy UI/UX course project, team Overthinkers). Built with Claude Code from the Figma file "MoveWell Medical".

## Run it

You need Node.js (v20 or newer) installed once: https://nodejs.org

```
npm install
npm run dev
```

Open http://localhost:5173 :
- `/patient`: patient app (mobile frame)
- `/physio`: physio workspace (empty for now, the physio UI direction isn't final)
- `/tokens`: every design token, live

## Design system

All tokens live in `design-system/tokens.json` (colors, type, spacing, radius, shadow, layout grids). `npm run dev` and `npm run build` turn it into `src/styles/tokens.css` automatically. Change a token in the JSON and every screen updates.

Tailwind's own colors and sizes are switched off, so only MoveWell tokens can be used. Class names follow the Figma variable names: `bg-action-primary`, `text-text-secondary`, `p-16`, `text-body`, `rounded-lg`. Full rules are in `CLAUDE.md`.

## Working with Claude Code

Open Claude Code in this folder. It reads `CLAUDE.md` first, so it knows the tokens, grid and product rules. To build a screen:

```
/build-screen https://www.figma.com/design/OCfymQ3WrD9gyJauvTDY5C/MoveWell-Medical?node-id=XXXX-XXXX patient
```

(right-click the frame in Figma, Copy link to selection). One screen per request.

## Putting it on GitHub (first time)

Easiest way, no terminal:
1. Install GitHub Desktop: https://desktop.github.com and sign in with your GitHub account.
2. File → Add local repository → choose this `movewell-app` folder. It will say it isn't a Git repository yet: click "create a repository" → Create repository.
3. Click **Publish repository**. Keep "Keep this code private" ticked unless you want it public. Done.
4. From now on: after Claude Code changes something, GitHub Desktop shows the changes. Write a short summary, **Commit to main**, then **Push origin**.

Or ask Claude Code to do it: install Git (https://git-scm.com) and the GitHub CLI (https://cli.github.com), run `gh auth login` once, then tell Claude Code: "initialise git, make the first commit and publish this as a private GitHub repo called movewell-app".

Teammates: on github.com, repo → Settings → Collaborators → Add people.

## Optional: live link for the team

Import the GitHub repo on https://vercel.com (framework: Vite, defaults are fine). Every push then gets its own preview link.
