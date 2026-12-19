# SwipeHire

Hackathon project (hirist MCP, submission 2026-12-19 18:00 IST). iOS app on Expo SDK 58: swipe deck of up to 20 real hirist jobs scored against the user's resume, plus a profile of cumulative strengths and gaps.

Read `docs/PLAN.md` first, then this file's Status and Decision log. Wireframes and prototypes are approved by the owner before product code.

## Rules
- The hirist MCP is read-only. Never claim an application was submitted. Right swipe means "interested"; Apply opens the hirist job page in the in-app browser, and only the user's answer to "Did you apply?" marks a job applied.
- The LLM never originates a fact about the resume or a job (same rule as the jobagent project). Models return indices or structured fields; code reads the words.
- Keys (hirist, LLM) live only in the API's environment, never in the app or the repo. `.env` is gitignored.
- The app reads jobs from the ingested `data/jobs.json` via the API, never from the MCP at demo time.
- Do not hardcode product values (deck size, refresh rule). They are open decisions in PLAN.md section 15.
- Keep docs current in the same change as the code.

## Layout
- `apps/mobile` Expo app (expo-router)
- `apps/api` Hono API (not created yet)
- `scripts/ingest` MCP to `data/jobs.json` (not created yet)
- `docs/` plan, wireframes, prototypes

## Status (update every session)
- Stage: plan v3 and wireframes v3 drawn, awaiting owner review. No product code yet.
- Done: Expo SDK 58 scaffold in `apps/mobile`, plan (`docs/PLAN.md`), wireframes (`docs/wireframes/`, mirrored in `~/Downloads/swipehire-wireframes/`).
- Next: owner approves wireframes v3, then clickable prototypes, then approval of prototypes, then build in the order in PLAN.md section 11.
- Blocked on: hirist MCP key (owner connects it with `claude mcp add`; never paste keys in chat), and the open decisions in PLAN.md section 15.

## Process rules
- Never delete or overwrite an earlier wireframe version. Each version is its own file in `docs/wireframes/` (`v1.html`, `v2.html`, `v3.html`; `index.html` lists them). New work goes in the next version file. The owner liked v1.
- Owner approves in order: plan, wireframes, prototypes. No product code before prototype approval.
- Docs the owner opens are self-contained HTML in `~/Downloads`, opened with `open`; the `.md` in `docs/` stays the source of truth.
- Update this file, `docs/PLAN.md` and the Obsidian note (`1- Projects/swipehire/SwipeHire.md`, single note, no four-file logs) in the same change as the work.
- No AI attribution in commits, README or docs.

## Decision log
- 2026-12-19 New app, not a jobagent reuse; port jobagent `score-v3` scoring logic only.
- 2026-12-19 MCP is read-only: ingest once to a file; app never reads the MCP at demo time.
- 2026-12-19 Voice dropped: forced fit.
- 2026-12-19 Apply opens the real hirist job page in the in-app browser; user answers "Did you apply?"; only that marks a job applied; profile built from applied jobs (owner to confirm vs also right swipes).
- 2026-12-19 Wireframes: 5 screens (Start, Deck, Job detail, Shortlist, Profile) plus pop-ups (building deck, left-swipe reason, did-you-apply, end of deck, error, empty).
- 2026-12-19 Wireframes v2: gap review (14 gaps), 15 user flows, new screens (check-what-we-read, preferences, settings, gap detail, closed job, login wall, pending banner, offline, low-fit deck). Corrected the privacy copy: the resume IS sent to the server and an AI model; say so.
- 2026-12-19 AI interviewer added as v1.1 (after v1 works), framed as private practice because brief direction 04 objects to AI-generated JD tests. Typing vs voice open.
- 2026-12-19 Wireframes v3: target roles definable on Profile (Applying for card, edit roles, update-deck confirmation, role pills on the deck, per-role strengths and gaps). v1 and v2 kept as separate files at the owner's request.
