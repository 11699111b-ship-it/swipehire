# SwipeHire - architecture and product plan

Working name. Status: plan awaiting approval. No wireframes yet; they follow this plan, then prototypes are approved before product code.

Deadline: submission 18:00 IST on 2026-12-19. Build window about 2.5 hours once approved.

## 1. Intent

Hackathon brief: build on the hirist MCP (read-only jobs and job-seeker profiles) something that solves job search for the builder. SwipeHire is an iOS app where a candidate uploads a resume and gets a small daily deck of 15-20 real hirist jobs, each scored against their resume. Swiping right means "interested"; swiping left means "not for me". The swipes feed a profile that shows the cumulative strengths and gaps across the jobs they chose.

Brief directions covered: 01 (jobs that fit, not keyword match), 05 (honesty flags on each card). 02 is addressed by the profile page. 03 and 04 are out of scope.

## 2. Goals, non-goals, anti-goals

Goals
- Deck of at most 20 jobs, ordered by fit score, each with a one-line reason.
- Resume upload and parsing on the phone's file picker.
- Profile page with cumulative strengths and gaps across right-swiped jobs, updating as you swipe.
- Honesty flag on every card (salary stated or not, stack specific or vague).

Non-goals
- Applying to jobs. The MCP is read-only, so a right swipe is "interested" and the shortlist links out to the hirist job.
- Accounts, login, multi-device sync, notifications, payments.
- Voice. Removed on 2026-12-19: forced fit.
- Android and web polish. iOS via Expo Go is the target.

Anti-goals (a failure even if it runs)
- The LLM inventing resume facts or job facts. Same rule as jobagent.
- A deck full of keyword matches that do not fit.
- A demo that breaks because the MCP or the LLM was slow.

## 3. System shape

```
hirist MCP --(ingest script, run once)--> data/jobs.json
                                              |
Phone (Expo app) <--HTTPS--> API (Hono) ---- jobs.json (read)
                               |
                               +-- LLM provider (resume parse, batch scoring)
```

Why a backend at all: the LLM key and the hirist key must never ship inside an iOS app, and scoring 20 jobs needs one batched model call. The backend is small and stateless.

Why ingest-then-read: the MCP is read-only and may be slow or rate-limited. A one-off script pulls jobs into a file, and the app never touches the MCP at demo time.

State: the phone keeps the resume text, the scored deck, the swipes and the profile in local storage. No database. The server keeps nothing per user.

## 4. Components

| Component | Responsibility | Notes |
|---|---|---|
| `scripts/ingest` | Pull jobs from the hirist MCP into `data/jobs.json`; dedupe by id; stamp fetched-at | Needs the personal key. Run first; it shows what the real fields are. |
| `apps/api` | `POST /resume` (file text in, parsed CV out), `POST /deck` (CV + preferences in, scored jobs out), `GET /health` | Hono. Holds all keys. Deployed so the phone can reach it. |
| `apps/mobile` | Screens, swipe gestures, local state | Expo SDK 58, expo-router, gesture-handler, reanimated. |
| Scoring module | Port of jobagent `score-v3`: 0-10 bands, matched and missing skills, one-line reason | Models point, code reads. No invented facts. |

## 5. Data contracts (draft)

Job (from ingest, fields to be confirmed against the real MCP)
`id, title, company, location, description, salaryText?, skills[], url, postedAt?, fetchedAt`

ScoredJob (API output)
`jobId, score 0-10, reason, matched[], missing[], honesty{salaryStated, stackSpecific, notes[]}`

Swipe (local)
`jobId, direction right|left, reasonChip? salary|stack|location|other, at`

Profile (derived locally)
`strengths[]{skill, count}`, `gaps[]{skill, count}` over right swipes; left-swipe reason counts.

## 6. Screens (5)

1. Start: upload resume, build the deck.
2. Deck: swipe cards with a counter ("7 / 20").
3. Job detail: why it scored what it did, what matches, what is missing.
4. Shortlist: right swipes, link out to the hirist job.
5. Profile: resume, cumulative strengths and gaps, left-swipe reasons.

## 7. UI/UX principles (no wireframes yet)

- One thumb. The deck is the home screen; swipe left/right plus two large buttons as a fallback (44 px minimum targets).
- Each card answers three questions at a glance: how well do I fit, why, and is this posting honest. Score is a number and a word, not a bare colour.
- Left swipe asks one optional tap for a reason (salary / stack / location / other). Never required.
- A finished deck is a feature: end screen says "That is today's 20", links to the shortlist and profile.
- Profile updates visibly on each right swipe so the cumulative idea is obvious in a demo.
- States on every screen: loading (scoring takes seconds, show progress), empty, error with retry, success.
- Light and dark mode. Calm palette, large type, generous spacing; no purple-gradient defaults.
- Undo last swipe.

## 8. Approaches considered

1. Expo app + small Hono API + ingested file (recommended). Safe keys, fast demo, iOS native feel.
2. Expo app calling the LLM directly. Fastest, but leaks keys into the binary. Rejected.
3. Web app only. Easiest, but the chosen target is iOS.

## 9. Risks and mitigations

| Risk | Mitigation |
|---|---|
| MCP fields thinner than assumed | Run ingest first; adjust scoring inputs before building UI |
| Scoring latency | One batched call for the whole deck, cached by resume + job hash |
| Resume parsing on odd PDFs | Test with real resumes early; fall back to pasting text |
| Phone cannot reach the API | Deploy to Vercel early, or tunnel; test on the phone before UI polish |
| Expo SDK or Expo Go mismatch | Project is on SDK 58, same as the user's other apps |

## 10. Build order once approved

1. Ingest script and a look at the real data.
2. API: resume parse + batched scoring, tested from curl.
3. Mobile: start screen to deck, then detail, shortlist, profile.
4. Honesty flags, left-swipe chips, undo.
5. Deploy, test on the phone, rehearse, submit by 17:45.

## 11. Open decisions (need the owner)

1. LLM provider for scoring: Gemini (jobagent's key, known behaviour) or Divyam (hackathon credits, OpenAI/Anthropic-compatible). Recommendation: write a thin provider interface, develop on Gemini, switch to Divyam only if its API works in 10 minutes.
2. Deck size: 15 or 20, and whether it refreshes daily or is one-off. Not decided here.
3. Backend host: Vercel (known to the owner) or a laptop tunnel for the demo.
4. Product name.
