# SwipeHire: plan

Working name. Status: plan v3. Wireframes v3 drawn (`docs/wireframes/v3.html`; v1 and v2 are kept beside it), waiting for your review. After that come clickable prototypes. Nothing is built until you approve the prototypes.

Submission: 18:00 IST, 19 Dec 2026. Build time once approved: about 2.5 hours.

## 1. What it is

An iPhone app that shows you a small deck of real hirist jobs, each scored against your resume. Swipe right on the ones you want, then apply on hirist. Your profile builds up a picture of your strengths and gaps across the jobs you applied to.

Brief directions it covers: **01** jobs that really fit, **05** honest postings. The profile also helps with 02 (standing out).

## 2. The user journey

1. **Upload your resume.** The app reads it and builds your deck.
2. **Swipe.** You see up to 20 jobs, best fit first. Right is "interested". Left is "not for me".
3. **Check a job.** Tap a card to see why it scored the way it did, what you match and what's missing.
4. **Apply.** On a shortlisted job, tap **Apply on hirist**. The real job page opens inside the app and you apply there.
5. **Confirm.** When you come back, the app asks "Did you apply?". Only your answer marks a job as applied.
6. **See your profile.** It shows your strengths and gaps across all the jobs you applied to.

## 3. Screens

| # | Screen | What you do there |
|---|---|---|
| 1 | Start | Upload your resume, check what we read, set preferences |
| 2 | Deck | Swipe through the jobs |
| 3 | Job detail | See why it scored what it did, then apply |
| 4 | Shortlist | See your interested and applied jobs |
| 5 | Profile | Define the roles you are applying for, see your cumulative strengths and gaps (filter by role), tap a gap to see what it blocked |
| 6 | Settings | Replace resume, edit preferences, see where data lives, clear data |
| 7 | AI interviewer (v1.1) | Practice an interview for a job or a gap |

Pop-ups and states are listed in the wireframes' checklist: building deck, left-swipe reason, did-you-apply, end of deck, errors, empty, offline, closed job.

## 4. How a card works

Every card answers three questions at a glance:
- **Do I fit?** A score out of 10 and a short word, not just a colour.
- **Why?** One line from the resume and the job description.
- **Is the posting honest?** A small flag if the salary is missing or the stack is vague.

## 5. Look and feel (no wireframes yet)

- One-thumb use. Big Skip and Interested buttons sit under the card for people who don't want to swipe.
- Left swipe offers one optional tap for why (salary, stack, location, other). It's never required.
- Undo the last swipe.
- A finished deck is a good ending: "That's today's 20", with links to your shortlist and profile.
- Every screen handles loading, empty, error and success.
- Light and dark mode. Calm colours, large type, generous spacing.

## 6. How it's built

```
hirist MCP --(run once)--> jobs file
                              |
iPhone app <----> small server ---- reads the jobs file
                       |
                       +---- AI model (reads resume, scores jobs)
```

- **App:** Expo SDK 58 and expo-router, with swipe gestures. The job page opens through the built-in in-app browser.
- **Server:** a small Hono server that holds the secret keys, because keys can't live inside an iPhone app.
- **Jobs:** the hirist MCP is read-only and may be slow, so a script copies the jobs into a file once. The app reads from that file during the demo.
- **Scoring:** the same method as jobagent's `score-v3`. It reads the resume and each job, then returns a 0 to 10 score with matched and missing skills. The AI never makes up facts.
- **Your data:** the resume, swipes and profile are saved on the phone. There is no login and no database. The resume text is sent to the server and an AI model to be read and scored, and is not stored on our server. The app must say this plainly (an earlier wireframe wrongly said the resume never leaves the phone).

## 7. Apply: what the app does and doesn't do

- **Does:** open the real hirist job page so you apply there, and ask you afterwards.
- **Doesn't:** submit anything for you or claim an application went through. The MCP is read-only.
- **Applied means:** you said so. Applied jobs feed your profile.

## 8. What counts as success

- The deck is full of jobs that really fit, not keyword matches.
- The apply flow works end to end on a real phone.
- The profile clearly shows strengths and gaps.
- The demo never depends on a slow service.

## 9. Not included

Login, notifications, payments, Android, web, and a job refresh schedule. Voice is not in version 1. Status tracking after applying (interview, offer, rejected) is not planned yet.

## 10. Risks

| Risk | What we do |
|---|---|
| The MCP data is thinner than expected | Run the ingest script first and adjust scoring before building screens |
| Scoring is slow | Score the whole deck in one call and cache it |
| A resume fails to read | Test real resumes early, and let the user paste text as a fallback |
| The phone can't reach the server | Deploy early and test on the phone before polishing |
| A job has no apply link | Show the job as view-only and flag it |

## 11. Build order

1. Ingest script, then look at the real data.
2. Server: read resume, score the deck.
3. App: Start, Deck, then Job detail, Shortlist and Profile.
4. Apply flow with the "Did you apply?" check.
5. Honesty flags, left-swipe reasons and undo.
6. Deploy, test on the phone, rehearse, submit by 17:45.

## 12. Version 1.1: AI interviewer (after version 1 works)

Not part of the first build or the 6 pm demo path. Drawn in the wireframes (section 7) so the design leaves room for it.

- **What:** a short practice interview (about 5 questions) for a shortlisted job, or focused on a gap from the Profile. Questions come from the real posting and the user's own resume. A debrief ties feedback to lines in the posting. Practice results show on the Profile next to the real gaps, and are private.
- **Where it plugs in:** an optional "Start practice" card on Job detail, and a "Practice questions" button on a gap's detail. The server gets one more endpoint. No new storage: results stay on the phone.
- **Honest caveat:** the hackathon brief (direction 04) asks to test people on the actual job, not an AI-generated JD. This interviewer uses the real posting but writes the questions with AI. It is framed as practice for the user, never as a test for employers.
- **Open:** typing only, or typing plus voice. Voice was dropped earlier as a forced fit, so it is shown only as a possibility.

## 12b. Target roles (added in plan v3)

The user defines which roles they are applying for on the Profile, not only at first launch.
- Profile has an "Applying for" card. Edit opens a list of roles: add any role by typing, accept a suggestion read from the resume, mark one as Main, switch others off without deleting.
- Saving offers "Update deck" (re-find and re-score for the roles, keeping swipes, shortlist and applied jobs) or "Save, update later".
- The Deck shows role pills (All roles, then one per active role) and each card says which role it matches. A role with no jobs shows an honest empty state.
- Profile strengths and gaps can be filtered by role.
- Roles are the user's own entries. Suggestions never become roles unless the user adds them.

## 13. Gaps found in the first wireframes and what changed

Critical: the privacy line was untrue (fixed). High: target roles could only be set at first launch (v3 adds them to Profile), no preferences step, no fix for a wrongly read resume, no feedback after a right swipe, apply dead ends (login wall, closed job, leaving without answering), no honest state for a thin or low-fit deck, no offline state. Medium: no first-run swipe hint, one-job profile looked like a trend, gaps had no next step, no Settings, mistakes could not be undone, a purposeless Share button, accessibility not stated. Full table with reasons in the wireframes (v3).

## 14. User flows

Sixteen flows plus one for v1.1, each mapped to screens, in the wireframes: first run, resume cannot be read, resume read wrongly, set preferences, swipe session, swipe right then apply, careful check then apply, left without answering, job closed or no link, few or low-fit jobs, finish the deck, learn from profile, replace resume, change target roles, no connection, fix a mistake, and (v1.1) practice interview.

## 15. Decisions for you

1. **AI provider:** Gemini (jobagent's key, known behaviour) or Divyam (hackathon credits). I'd start on Gemini and switch only if Divyam works within 10 minutes.
2. **Deck size and refresh:** 15 or 20, and whether it renews daily or is one-off.
3. **Where the server runs:** Vercel, or a laptop tunnel for the demo.
4. **Profile source:** count only jobs marked applied (my recommendation, it matches what you described), or count right swipes too.
5. **Name:** `swipehire` is a placeholder.
6. **Preferences step:** keep it in the first build, or cut it to save time. Recommendation: keep it, it protects the deck from wrong-city jobs.
7. **After the deck:** new deck tomorrow, or only on a button press.
8. **Several roles at once:** drawn as several active roles with a filter on the deck. Alternative: one role at a time.
9. **Interviewer (v1.1):** typing only or plus voice, and whether the "practice, not a test" framing is acceptable.
