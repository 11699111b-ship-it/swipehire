import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { buildDeck, sampleCandidate } from "./deck.ts";
import { demoResume, isDemo, loadSnapshot, saveSnapshot } from "./demo.ts";
import { fileToText, HttpError, parseResumeText } from "./resume.ts";
import type { Cv, Prefs } from "./score.ts";
import { voiceAgent } from "./voice.ts";
import { groupThemes } from "./themes.ts";

const app = new Hono();
app.use("*", cors());

const deckSize = () => {
  const n = Number(process.env.DECK_SIZE);
  return Number.isInteger(n) && n >= 1 ? n : Infinity;
};
const strs = (v: unknown, max = 10): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === "string" && x.length < 100).slice(0, max) : [];

app.get("/health", (c) => c.json({ ok: true }));

app.post("/resume", async (c) => {
  const type = c.req.header("content-type") ?? "";
  let text: string;
  if (type.includes("multipart/form-data")) {
    const file = (await c.req.parseBody()).file;
    if (!(file instanceof File)) throw new HttpError(400, "Send the resume as the 'file' field.");
    text = await fileToText(new Uint8Array(await file.arrayBuffer()), file.name);
  } else {
    const body = await c.req.json().catch(() => ({}));
    if (typeof body.fileBase64 === "string" && typeof body.name === "string") {
      if (body.fileBase64.length > 14_000_000) throw new HttpError(413, "That file is too big. Use a resume under 10 MB.");
      text = await fileToText(new Uint8Array(Buffer.from(body.fileBase64, "base64")), body.name.slice(0, 200));
    } else {
      if (typeof body.text !== "string") throw new HttpError(400, "Send { text } or a file.");
      text = body.text.slice(0, 60_000);
    }
  }
  return c.json(await parseResumeText(text));
});

app.post("/demo-resume", async (c) => c.json(await demoResume()));

app.post("/sample-candidate", async (c) => c.json(await sampleCandidate()));

app.post("/deck", async (c) => {
  const body = await c.req.json().catch(() => null);
  if (!body || !Array.isArray(body.cv?.skills)) throw new HttpError(400, "Send { cv: { skills }, prefs }.");
  const cv: Cv = { skills: strs(body.cv.skills, 200), years: typeof body.cv.years === "number" ? body.cv.years : undefined, headline: typeof body.cv.headline === "string" ? body.cv.headline.slice(0, 120) : undefined };
  const prefs: Prefs = { roles: strs(body.prefs?.roles, 5), cities: strs(body.prefs?.cities), workModes: strs(body.prefs?.workModes, 3) };
  const started = Date.now();
  const demo = await isDemo(cv);
  try {
    const { jobs, considered } = await buildDeck(cv, prefs, deckSize());
    if (demo && jobs.length) await saveSnapshot(jobs);
    return c.json({ jobs, considered, ms: Date.now() - started, source: "hirist-mcp" });
  } catch (e) {
    const snap = demo ? loadSnapshot() : null;
    if (!snap) throw e;
    console.error("deck failed, serving the saved demo deck", (e as Error).message);
    return c.json({ jobs: snap.jobs, considered: snap.jobs.length, ms: Date.now() - started, source: "snapshot", savedAt: snap.savedAt });
  }
});

app.post("/themes", async (c) => {
  const body = await c.req.json().catch(() => null);
  return c.json(await groupThemes(strs(body?.items, 200)));
});

app.post("/voice-agent", async (c) => {
  const body = await c.req.json().catch(() => null);
  const jobId = Number(body?.jobId);
  const persona = body?.persona;
  if (!Number.isInteger(jobId) || (persona !== "hr" && persona !== "manager")) throw new HttpError(400, "Send { jobId, persona: 'hr' | 'manager' }.");
  return c.json(await voiceAgent(jobId, persona, {
    name: typeof body.name === "string" ? body.name.slice(0, 60) : undefined,
    matched: strs(body.matched, 12), missing: strs(body.missing, 12),
    years: typeof body.years === "number" ? body.years : undefined,
    skills: strs(body.skills, 60), headline: typeof body.headline === "string" ? body.headline.slice(0, 120) : undefined,
  }));
});

app.onError((err, c) => {
  if (err instanceof HttpError) return c.json({ error: err.message }, err.status as 400);
  console.error(err);
  return c.json({ error: "Something went wrong reaching the job data. Try again." }, 502);
});

const port = Number(process.env.PORT) || 8790;
serve({ fetch: app.fetch, port, hostname: "0.0.0.0" }, () => {
  console.log(`api on :${port}`);
  demoResume().then((d) => buildDeck(d.cv, d.prefs, deckSize())).then(async (r) => { await saveSnapshot(r.jobs); console.log(`demo deck warmed and saved: ${r.jobs.length} jobs`); }).catch((e) => console.error("warm-up failed", e));
});
