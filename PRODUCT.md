# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

**Patients** recovering from injury or surgery at home, aged 20 to 70+, many in pain, anxious or not confident with apps. Their job: complete the home exercise plan their physiotherapist prescribed (morning and evening sessions), correctly and safely, without a therapist in the room, and report how it went.
- Iva, 38, after knee surgery.
- Georgi, 60+, after surgery, not confident with apps.

**Physiotherapists** who prescribe each patient's plan and its limits, and adjust it remotely from reported pain and effort. Vesela sees about 15 patients a day and needs to be fast and precise, with red flags first.

Iva, Georgi and Vesela are design personas, not real people.

## Product Purpose

MoveWell Medical is a physio and rehab platform for a chain of 8 clinics in Bulgaria: a patient app (mobile) and a physio workspace (desktop, tablet friendly). Patients follow a personalised home plan, report pain and effort, and stay connected to their physio, so they recover safely without coming to the clinic for every check-in. Success means patients keep up their sessions (consistency) and pain or red flags reach the physio in time.

## Positioning

Two things most home-rehab apps don't pair:
1. A physiotherapist who actively reviews each patient's reported pain and effort and adjusts the plan, instead of a static program. AI may adjust the daily dose, but only within the limits the physio set, and it always shows why.
2. A safety-gated session: a check before the session, plus "It hurts" and "stop for today" paths during it, so pain can pause or escalate a session before it does harm, not only get logged afterwards.

## Operating Context

- Two daily sessions (morning and evening); evening unlocks after the morning session.
- A quick check before each session asks how the patient feels today.
- During a session: a full-screen exercise screen per exercise with a follow-along video, "It hurts" (opens the pain report) and "Set done" (confirms the reps for the set).
- The pain report uses a 3D orb with a 0 to 10 slider.
- A "stop for today" flow, with a call-the-clinic option for red flags.
- A check-in after the session captures pain and effort.
- A weekly view: sessions done, a recovery milestone, and day-by-day history.
- An updates feed where the physio notes plan changes; anything that changes today's session also shows on Today.

## Capabilities and Constraints

- Patient app: mobile only, 360 to 430 wide. No hover; pressed is the only feedback state.
- One primary action per screen.
- The physio sets the plan and its limits. Anything that looks like a medical decision stays with the physio. AI never talks about the diagnosis.
- Terminology: say "consistency", never "adherence".
- Physio workspace: the direction (navigation, layout, colour use) is not decided. It is desktop first and tablet friendly.
- Figma (file "MoveWell Medical") is the source of truth for the design. The coded app in this repo is a prototype of that design (Vite, React, TypeScript, Tailwind), not the shipping product.

## Brand Commitments

- Name: MoveWell (MoveWell Medical).
- Voice: calm, gentle and plain, for patients who may be older, in pain or anxious. No long dashes in UI copy.
- Bulgarian and English copy; Bulgarian text is marked `lang="bg"`.
- Red is reserved for pain, red flags and "don't do this" marks; never decorative.

## Evidence on Hand

- A course project (Telerik Academy UI/UX Upskill, team Overthinkers).
- The team has done real user research with patients and general physiotherapists. None of them are users of a MoveWell clinic. The findings are not in this repo; don't invent quotes, numbers or conclusions from it.
- No testimonials, pricing, clinical or regulatory evidence. Don't fabricate any.
- Figma file "MoveWell Medical": patient screens (P01 to P09, S1 to S7, v2 rebuilds) and the Patient Components library.
- Specs and wireframes one folder up, on Zarko's machine (`../movewell-screens-v2.md`, `../wireframes-round2/`, `../pain-scale/`). They are not in this repo.

## Product Principles

1. Calm and clear beat clever: the audience is stressed, sometimes in pain, and often unsure with apps.
2. Safety before momentum: pain checks and stop or escalation paths come before streaks, gamification or pressure to keep going.
3. The physio stays visibly in the loop: plan changes and their reasons always reach the patient.
4. Exact, plain copy: use the agreed wording, and show realistic content, never wireframe placeholders.

## Accessibility & Inclusion

The audience skews older (up to 70+) and may be in pain or anxious.
- Body text at least 16px; nothing under 14px.
- Touch targets at least 48px.
- Text contrast at least 4.5:1.
- State is never shown by colour alone.
- Motion respects reduced-motion settings; the pain orb has a still fallback.
