# SwipeHire

Hackathon project (hirist MCP, submission 2026-12-19 18:00 IST). iOS app on Expo SDK 58: swipe deck of up to 20 real hirist jobs scored against the user's resume, plus a profile of cumulative strengths and gaps.

Read `docs/PLAN.md` first, then this file's Status and Decision log. Wireframes and prototypes are approved by the owner before product code.

## Rules
- The hirist MCP is read-only. Never claim an application was submitted. Right swipe means "interested"; only the user's answer to "Did you apply?" marks a job applied. The MCP jobs (synthetic dataset) carry no apply URL, so Apply opens a page only when `APPLY_URL_TEMPLATE` is set to a verified pattern; otherwise the app offers "Mark as applied" and says why.
- The LLM never originates a fact about the resume or a job (same rule as the jobagent project). Models return indices or structured fields; code reads the words.
- Keys (hirist, LLM) live only in the API's environment, never in the app or the repo. `.env` is gitignored.
- The API calls the MCP live with a 15-minute in-memory cache (600 entries, oldest evicted). A full deck builds in about 2 s.
- Scoring is deterministic code (must-have skills, experience, location and work mode); no model in the score. Divyam (OpenAI Chat Completions, `DIVYAM_*` env) is for the voice agents only.
- Do not hardcode product values (deck size, refresh rule). They are open decisions in PLAN.md section 15.
- Keep docs current in the same change as the code.

## Layout
- `apps/mobile` Expo app (expo-router)
- `apps/api` Hono API: `src/mcp.ts` client, `src/score.ts` scoring (+ tests), `src/resume.ts`, `src/deck.ts`, `src/index.ts` routes
- `docs/` plan, wireframes, prototypes

## Status (update every session)
- Stage: v1 built and verified in the browser at phone size (17 scripted user flows); pushed to the private GitHub repo `swipehire` after each iteration.
- Run: API `cd apps/api && pnpm start` (:8790, all interfaces). App on a phone: `cd apps/mobile && EXPO_PUBLIC_API_URL=http://<Mac LAN IP>:8790 npx expo start`, scan the QR with Expo Go (same Wi-Fi). Web: add `--web`.
- Keys in `apps/api/.env` (gitignored): hirist MCP, Divyam, ElevenLabs (added via `@elevenlabs/cli onboard`).
- Voice (built 2026-12-19): job detail of a shortlisted or applied job has "Talk to <company>" with HR and Hiring manager. `POST /voice-agent` (`apps/api/src/voice.ts`) creates one ElevenLabs agent per job, persona and resume (cached in memory, 200 max): its own name, title and Indian-English voice per job, a prompt built from the job (get_job) and company profile (get_company: hiring data, salary bands, funnel, other open roles) plus the user's resume skills. It explains the company, runs a mock interview on request, suggests other roles at the company that fit and what to improve. Model: Divyam (custom-llm, key stored as ElevenLabs secret `swipehire-divyam-key`), falls back to gemini-3.5-flash. The call runs inside the app on `/call` (`src/app/call.tsx` + `src/lib/call-html.ts`): a WebView (iframe on web) with an https base URL so the mic is allowed, running `@elevenlabs/client` with our own UI (avatar, status, transcript, mute, end). Divyam custom-llm URL must be the BASE url (`.../v1`); ElevenLabs appends `/chat/completions` itself (a full URL made every call fail with `custom_llm generation failed`). Text test harness: `cd apps/api && npx tsx --env-file=.env scripts/talk-test.mts <agentId> "line 1" "line 2"`.
- Demo: Start screen leads with "Use the demo resume" (fictional Aarav Mehta, `apps/api/src/demo.ts`). The API pre-warms that deck at startup and saves it to `apps/api/data/demo-deck.json` (synthetic hirist data); if the MCP is down or rate-limited the demo resume and deck are served from that snapshot. MCP calls are capped at 4 in parallel with backoff on 429.
- Open: refresh rule; deck size (`DECK_SIZE` env, empty = no limit, owner's call 2026-12-19; the API looks up at most 60 jobs, `MAX_DETAIL` in `deck.ts`), apply URL pattern, backend host for use off the home Wi-Fi.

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
- 2026-12-19 Build: scoring is deterministic (no LLM) and the API reads the MCP live with a cache, replacing the ingest-to-file plan. Faster, free and every point is explainable.
- 2026-12-19 `hirist.com/j/<id>` returned a 404; MCP jobs have no apply URL. Apply link is an env setting, empty by default, with an honest "Mark as applied" fallback.
- 2026-12-19 Voice is back for v1 (owner): at the end of the flow the user talks to the company's HR (questions about the company, from MCP data) and its hiring manager (mock interview), via ElevenLabs. Divyam uses Chat Completions. Personas are labelled AI practice.
- 2026-12-19 Demo optimisation (owner request): built-in demo resume, warm cache, on-disk snapshot fallback, 429 backoff. The hirist MCP rate-limited (429) after many test runs, which is why.
- 2026-12-19 Owner: remove the 20-job limit for now (DECK_SIZE empty = no limit, lookup pool 60) and clear all existing data (store key bumped to `swipehire-v2`, so every device starts fresh).
- 2026-12-19 Voice agents: HR + hiring manager per job (owner), ElevenLabs voice with Divyam as the model, hosted talk-to page so it runs in Expo Go today; native in-app voice needs a dev build (later). Personas are labelled AI practice, never claim to be real employees.
- 2026-12-19 Voice call moved in-app (owner: no external website). Root cause of the failed calls: custom-llm URL included /chat/completions twice. Tested by text over the agent WebSocket: HR (company, fitting roles, unknown facts, honesty) and hiring manager (mock interview + feedback) both pass.
- 2026-12-19 Strengths and gaps (owner: like jobagent, all shortlisted jobs): Profile counts every shortlisted job (right swipe or applied), shares as 'N of M jobs'. Variant names are merged into themes by one Divyam call (`POST /themes`, `apps/api/src/themes.ts`): the model returns index numbers only, code keeps the postings' words; cached; falls back to raw names. Gap detail lists the jobs and the wordings merged.
- 2026-12-19 Pushed screens use an opaque header (iOS 26 headers are translucent and drew over Settings content).

- 2026-12-19 Job detail from the deck shows Skip / Save to shortlist (owner: Apply there was confusing). Apply / Mark as applied only appears once the job is shortlisted.
- 2026-12-19 Voice agents are created in the background when a job is shortlisted (lib/prewarm.ts), so Call opens in under 0.1 s. Job description is shown as headings, bullets and 15 pt text.
- 2026-12-19 Branding: green #1f8f5a, logo = two stacked job cards with a heart (components/logo.tsx; icon PNGs in assets/images). Home leads with the problem ("Stop scrolling jobs that don't fit you") and four value rows; the deck header shows the logo; a logo splash shows while loading.
- 2026-12-19 Work mode defaults to On-site (owner). Stored as hirist value "Office", shown as "On-site" on cards. Demo deck stays at 60 jobs.
- 2026-12-19 Typeface: Plus Jakarta Sans (owner: modern but readable), one family per weight via face() in ui.tsx because iOS custom fonts ignore fontWeight; body line height 1.45; app waits for fonts before first render; call page loads it from Google Fonts.
- 2026-12-19 Resume upload on iPhone failed with "Couldn't reach the server" (multipart file:// never reached the API). Native now reads the file with expo-file-system/legacy and posts { fileBase64, name } JSON to /resume; web still uses multipart. Server caps base64 at 14 MB.
- 2026-12-19 Icons showed as "?" boxes on iPhone after the font change. Ionicons.font is now preloaded in the root useFonts with Plus Jakarta Sans.
- 2026-12-19 Light theme only (owner: "go back to white theme"). useTheme always returns light, status bar dark, app.json userInterfaceStyle light; the dark palette is kept in theme.ts.
- 2026-12-19 Icons still "?" on iPhone after preloading Ionicons: likely clash with Expo Go's own "ionicons" font. All icons now come from components/icon.tsx, an Ionicons set registered under the private family "swipehire-ionicons" and preloaded in the root useFonts.
- 2026-12-19 Role suggestions from the resume (owner) on Applying for and onboarding prefs: lib/roles.ts maps resume skills to 13 role families in code (needs 2+ matching skills; "Senior" when 5+ years; resume headline first), shows the skills it is based on, hides roles already added. No model.
- 2026-12-19 Role suggestions from the resume (owner) on Applying for and onboarding prefs: lib/roles.ts maps resume skills to 13 role families in code (needs 2+ matching skills; "Senior" when 5+ years; resume headline first), shows the skills it is based on, hides roles already added. No model.
- 2026-12-19 Calls disclose the AI persona (owner): both greetings say "an AI-generated persona", the call screen has an "AI-generated persona" badge above the name. Opening with salary gets one friendly sarcastic line, then the real band (tested by text).
