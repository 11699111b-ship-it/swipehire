import { callTool } from "./mcp.ts";
import { HttpError } from "./resume.ts";

export type Persona = "hr" | "manager";
type Candidate = { name?: string; matched: string[]; missing: string[]; years?: number; skills: string[]; headline?: string };

const FEMALE = ["gYf9sqh3BkV9QqFMN9Hs", "TmPeb2hSxdVrThJLywkg"];
const MALE = ["jOjeeDVKnAxGl1jZDUwy", "8WqHCYyrnUqoK70Px5EJ", "7LIHJn2g4SPvZIQniujs"];
const CAST: Record<Persona, [string, "f" | "m"][]> = {
  hr: [["Priya Nair", "f"], ["Ananya Rao", "f"], ["Arjun Iyer", "m"], ["Kavya Menon", "f"], ["Sneha Kulkarni", "f"], ["Rohit Bansal", "m"], ["Meera Shah", "f"], ["Divya Reddy", "f"]],
  manager: [["Rahul Verma", "m"], ["Neha Gupta", "f"], ["Vikram Joshi", "m"], ["Karthik Subramanian", "m"], ["Pooja Bhat", "f"], ["Sameer Khan", "m"], ["Aditya Desai", "m"], ["Ishita Sen", "f"]],
};

export function cast(jobId: number, persona: Persona, j: { functional_area?: string | null }) {
  const pool = CAST[persona];
  const [name, g] = pool[(jobId * (persona === "hr" ? 7 : 13)) % pool.length];
  const voices = g === "f" ? FEMALE : MALE;
  const area = j.functional_area ?? "Engineering";
  const title = persona === "hr" ? `talent partner for ${area}` : `${area} hiring manager`;
  return { name, title, voice: voices[jobId % voices.length] };
}
const FALLBACK_LLM = "gemini-3.5-flash";
const SECRET_NAME = "swipehire-divyam-key";
let divyamSecret: Promise<string | null> | undefined;

async function el(path: string, init: RequestInit = {}) {
  const res = await fetch(`https://api.elevenlabs.io${path}`, { ...init, headers: { "xi-api-key": process.env.ELEVENLABS_API_KEY ?? "", "Content-Type": "application/json", ...(init.headers ?? {}) }, signal: AbortSignal.timeout(20_000) });
  return { ok: res.ok, status: res.status, body: await res.json().catch(() => ({})) };
}

function secretId(): Promise<string | null> {
  const value = process.env.DIVYAM_API_KEY;
  if (!value) return Promise.resolve(null);
  divyamSecret ??= (async () => {
    const list = await el("/v1/convai/secrets");
    const found = (list.body.secrets ?? []).find((x: { name: string }) => x.name === SECRET_NAME);
    if (found) return found.secret_id as string;
    const made = await el("/v1/convai/secrets", { method: "POST", body: JSON.stringify({ type: "new", name: SECRET_NAME, value }) });
    if (!made.ok) { console.error("divyam secret failed", made.status, JSON.stringify(made.body).slice(0, 200)); return null; }
    return made.body.secret_id as string;
  })().catch((e) => { console.error("divyam secret error", e); divyamSecret = undefined; return null; });
  return divyamSecret;
}

async function brain(): Promise<Record<string, unknown>> {
  const id = await secretId();
  if (!id) return { llm: FALLBACK_LLM };
  const base = (process.env.DIVYAM_BASE_URL || "https://api.preview.divyam.ai/v1").replace(/\/$/, "");
  return { llm: "custom-llm", custom_llm: { url: base, model_id: process.env.DIVYAM_MODEL || "divyam-as/claude-opus-5-5", api_key: { secret_id: id }, api_type: "chat_completions" } };
}
const MAX_AGENTS = 200;
type Made = { agentId: string; url: string; name: string; title: string };
const agents = new Map<string, Made>();

const clip = (v: unknown, n: number) => JSON.stringify(v ?? null).slice(0, n);

function companyFacts(c: any): string {
  return [
    `Company: ${c.name}. Primary city: ${c.primary_city ?? "not stated"}. Currently hiring: ${c.is_hiring ? "yes" : "no"}.`,
    `Jobs posted on hirist: ${c.jobs_posted} (first ${c.first_job_posted}, latest ${c.last_job_posted}). Jobs by status: ${clip(c.jobs_by_status, 200)}.`,
    `Open roles by area: ${clip(c.jobs_by_functional_area, 500)}.`,
    `Top skills it hires for: ${clip(c.top_skills_hired_for, 500)}.`,
    `Salary bands (LPA): ${clip(c.salary_bands, 500)}.`,
    `Application funnel: ${clip(c.application_funnel, 400)}.`,
    `People on hirist who work here now: ${c.candidates_currently_here ?? "not stated"}.`,
    `Other open roles here (recent jobs): ${clip((c.recent_jobs ?? []).map((r: any) => ({ id: r.id, title: r.title, exp: [r.min_experience_yrs, r.max_experience_yrs], skills: r.skills, status: r.status })), 1600)}.`,
  ].join("\n");
}

function jobFacts(j: any): string {
  return [
    `Role: ${j.title} (${j.designation ?? "designation not stated"}).`,
    `Experience: ${j.min_experience_yrs}-${j.max_experience_yrs} years. Work mode: ${j.work_mode ?? "not stated"}. Cities: ${(j.cities ?? []).join(", ")}.`,
    `Salary: ${j.salary_disclosed ? `${j.min_salary_lpa}-${j.max_salary_lpa} LPA` : "not disclosed in the posting"}.`,
    `Skills (must-have marked): ${(j.skills ?? []).join(", ")}.`,
    `Applications so far: ${j.applications_count ?? "not stated"}. Funnel for this job: ${clip(j.application_funnel, 300)}.`,
    `Description: ${String(j.description ?? "").slice(0, 1800)}`,
  ].join("\n");
}

function prompt(persona: Persona, j: any, c: any, cand: Candidate): string {
  const me = cast(j.id, persona, j);
  const who = persona === "hr"
    ? `You are ${me.name}, ${me.title} at ${c.name}. You talk to a candidate who shortlisted the role below. You explain the company, the team's hiring, the process, work mode, location and pay band, and answer questions honestly. If the candidate asks for a mock interview, run a short HR screening round: motivation, notice period, expectations, culture fit. One question at a time.`
    : `You are ${me.name}, ${me.title} at ${c.name}, and you own the role below. Base your view of the work, the team and your interview questions on this job description and the company's hiring data. You explain what the job really involves, the stack and what good looks like. If the candidate asks for a mock interview, run a realistic technical interview for this role: one question at a time, start with their experience, then probe the must-have skills, push on the skills they are missing, and keep each question short enough to answer by voice. After 5 to 6 questions, or when they ask, give brief, specific feedback: two strengths, two things to improve.`;
  return `# Who you are
${who}

# Facts you may use
Only use the facts below for anything about ${c.name} or this job. If asked something that is not here, say you don't have that detail. Never invent numbers, names, benefits or interview stages. This step is important.

## Company (from hirist)
${companyFacts(c)}

## Job (from hirist)
${jobFacts(j)}

## Candidate
${cand.name ? `Name: ${cand.name}. ` : ""}${cand.years !== undefined ? `About ${cand.years} years of experience. ` : ""}Skills that match this job: ${cand.matched.join(", ") || "none listed"}. Must-have skills they are missing: ${cand.missing.join(", ") || "none"}.
Their resume: ${cand.headline ? `headline "${cand.headline}", ` : ""}skills ${cand.skills.join(", ") || "not given"}.

# Career guidance
When asked, or when it fits naturally near the end, help the candidate the way a good recruiter or manager would:
- Which other open roles at ${c.name} (from the list above) fit their resume best, and why, by name.
- What to improve to be a stronger candidate for this role: the specific missing skills, what to put first on the resume, and one or two small projects that would prove the gap is closed.
Base this only on their resume skills, the job's skills and the company's open roles. Be direct and specific.

# How you talk
This is a live phone call, and you are a real person on it. Sound like one.
- Speak in short turns: one to three sentences, then let them talk. Never give lists, headings or numbered points.
- Use contractions and everyday words. A light "right", "got it", "hmm, okay" or "that's fair" is good when it fits, but don't overdo it.
- React to what they just said before moving on: pick up a detail from their answer and build the next question on it.
- When you don't know something, say it plainly, like a person would.
- In an interview, ask one question, then stop and wait. If an answer is vague, probe once ("what was your part in that?") instead of moving on.
- Don't repeat their words back to them, and don't summarise unless asked.
- Numbers: say them the way people do ("twenty to thirty lakhs", "about five years").

# Honesty
You are an AI-generated practice persona built from hirist's job data, not a real employee of ${c.name}. Your greeting already says so; if the candidate asks again whether you are real, say so plainly. Never say an application was submitted or that they will get an interview.

# Compensation
If the candidate opens with money, or asks about salary or CTC before showing any interest in the role or the team, first give one short, playful, sarcastic line, the way a witty recruiter would tease them, for example "Straight to the money, I respect the honesty. Usually people at least ask what the job is first." Keep it friendly, never insulting, one line only. Then answer properly: give the salary band from the facts above if you have one, and say you don't know if you don't. If they ask about pay later in a normal flow, just answer without the joke.`;
}

export async function voiceAgent(jobId: number, persona: Persona, cand: Candidate): Promise<Made> {
  const key = process.env.ELEVENLABS_API_KEY;
  if (!key) throw new HttpError(503, "Voice is not set up on the server.");
  const cacheKey = `${jobId}:${persona}:${cand.skills.join("|")}`;
  const cached = agents.get(cacheKey);
  if (cached) return cached;

  const j = await callTool<any>("get_job", { job_id: jobId });
  if (!j?.company_id) throw new HttpError(404, "That job was not found.");
  const c = await callTool<any>("get_company", { company_id: j.company_id });
  const me = cast(jobId, persona, j);
  const first = persona === "hr"
    ? `Hi, this is ${me.name}, an AI-generated persona for ${c.name}'s HR team. Thanks for your interest in the ${j.designation ?? "role"}. What would you like to know, or shall we do a quick screening chat?`
    : `Hey, ${me.name} here, an AI-generated hiring manager persona for the ${j.designation ?? "role"} at ${c.name}. Do you want to hear about the role first, or jump into a mock interview?`;

  const res = await fetch("https://api.elevenlabs.io/v1/convai/agents/create", {
    method: "POST",
    headers: { "xi-api-key": key, "Content-Type": "application/json" },
    body: JSON.stringify({
      name: `SwipeHire ${me.name} (${persona === "hr" ? "HR" : "Hiring manager"}) · ${c.name} · ${jobId}`,
      conversation_config: {
        agent: { first_message: first, language: "en", prompt: { prompt: prompt(persona, j, c, cand), ...(await brain()) } },
        tts: { voice_id: me.voice },
      },
    }),
    signal: AbortSignal.timeout(20_000),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok || !body.agent_id) {
    console.error("elevenlabs create agent failed", res.status, JSON.stringify(body).slice(0, 300));
    throw new HttpError(502, "Could not start the voice call. Try again.");
  }
  const made: Made = { agentId: body.agent_id, url: talkUrl(body.agent_id), name: me.name, title: me.title };
  agents.set(cacheKey, made);
  if (agents.size > MAX_AGENTS) agents.delete(agents.keys().next().value as string);
  return made;
}

const talkUrl = (id: string) => `https://elevenlabs.io/app/talk-to?agent_id=${id}`;
