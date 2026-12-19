# SwipeHire

Hackathon project (hirist MCP, submission 2026-12-19 18:00 IST). iOS app on Expo SDK 58: swipe deck of up to 20 real hirist jobs scored against the user's resume, plus a profile of cumulative strengths and gaps.

Read `docs/PLAN.md` first. Wireframes and prototypes are approved by the owner before product code.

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
