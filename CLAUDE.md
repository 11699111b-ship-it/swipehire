# SwipeHire

Hackathon project (hirist MCP, submission 2026-12-19 18:00 IST). iOS app on Expo SDK 58: swipe deck of up to 20 real hirist jobs scored against the user's resume, plus a profile of cumulative strengths and gaps.

Read `docs/PLAN.md` first, then this file's Status and Decision log. Wireframes and prototypes are approved by the owner before product code.

## Rules
- The hirist MCP is read-only. Never claim an application was submitted. Right swipe means "interested"; Apply opens the hirist job page in the in-app browser, and only the user's answer to "Did you apply?" marks a job applied.
- The LLM never originates a fact about the resume or a job (same rule as the jobagent project). Models return indices or structured fields; code reads the words.
- Keys (hirist, LLM) live only in the API's environment, never in the app or the repo. `.env` is gitignored.
- The app reads jobs from the ingested `data/jobs.json` via the API, never from the MCP at demo time.
- Do not hardcode product values (deck size, refresh rule). They are open decisions in PLAN.md section 12.
- Keep docs current in the same change as the code.

## Layout
- `apps/mobile` Expo app (expo-router)
- `apps/api` Hono API (not created yet)
- `scripts/ingest` MCP to `data/jobs.json` (not created yet)
- `docs/` plan, wireframes, prototypes

## Status (update every session)
- Stage: wireframes drawn, awaiting owner review. No product code yet.
- Done: Expo SDK 58 scaffold in `apps/mobile`, plan (`docs/PLAN.md`), wireframes (`docs/wireframes/index.html`, copy at `~/Downloads/swipehire-wireframes.html`).
- Next: owner approves wireframes, then clickable prototypes, then approval of prototypes, then build in the order in PLAN.md section 11.
- Blocked on: hirist MCP key (owner connects it with `claude mcp add`; never paste keys in chat), and the open decisions in PLAN.md section 12.

## Process rules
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
