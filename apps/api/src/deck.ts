import { callTool } from "./mcp.ts";
import { scoreJob, splitSkills, type Cv, type Prefs, type RawJob, type ScoredJob } from "./score.ts";

type Compact = { id: number; skills: string; title: string };
const POOL_PER_SEARCH = 25;
const MAX_DETAIL = 40;
const MAX_SEARCHES = 6;

function searches(cv: Cv, prefs: Prefs): { role: string; args: Record<string, unknown> }[] {
  const base: Record<string, unknown> = { status: "active", limit: POOL_PER_SEARCH };
  if (cv.years !== undefined) base.experience_years = Math.round(cv.years);
  if (prefs.workModes.length === 1) base.work_mode = prefs.workModes[0];
  const roles = prefs.roles.length ? prefs.roles.slice(0, 3) : [cv.headline ?? cv.skills.slice(0, 3).join(" ")];
  const cities = prefs.cities.length ? prefs.cities.slice(0, 2) : [undefined];
  const out: { role: string; args: Record<string, unknown> }[] = [];
  for (const role of roles) for (const city of cities)
    out.push({ role, args: { ...base, query: role, ...(city ? { city } : {}) } });
  const top = cv.skills.slice(0, 3).join(" ");
  if (top && roles[0]) out.push({ role: roles[0], args: { ...base, query: `${roles[0]} ${top}` } });
  return out.slice(0, MAX_SEARCHES);
}

async function inChunks<T, R>(items: T[], size: number, fn: (x: T) => Promise<R>): Promise<R[]> {
  const out: R[] = [];
  for (let i = 0; i < items.length; i += size) out.push(...(await Promise.all(items.slice(i, i + size).map(fn))));
  return out;
}

export async function buildDeck(cv: Cv, prefs: Prefs, size: number): Promise<{ jobs: ScoredJob[]; considered: number }> {
  const results = await Promise.all(searches(cv, prefs).map(async (s) => ({ role: s.role, rows: (await callTool<{ results: Compact[] }>("search_jobs", s.args)).results })));
  const have = new Set(cv.skills.map((s) => s.toLowerCase()));
  const roles = [...new Set(results.map((r) => r.role))];
  const claimed = new Set<number>();
  const byRole = new Map<string, [number, number][]>();
  for (const { role, rows } of results) for (const r of rows) {
    if (claimed.has(r.id)) continue;
    claimed.add(r.id);
    const skills = r.skills.split(",").map((s) => s.trim().toLowerCase());
    const overlap = skills.filter((s) => have.has(s)).length / Math.max(skills.length, 1);
    byRole.set(role, [...(byRole.get(role) ?? []), [r.id, overlap]]);
  }
  const share = Math.ceil(MAX_DETAIL / Math.max(roles.length, 1));
  const picked: [number, { role: string }][] = [];
  for (const role of roles)
    for (const [id] of (byRole.get(role) ?? []).sort((x, y) => y[1] - x[1]).slice(0, share)) picked.push([id, { role }]);
  const pool = claimed;

  const details = await inChunks(picked, 10, async ([id, meta]) => {
    const j = await callTool<RawJob & { skills: string[] }>("get_job", { job_id: id });
    return { j, role: meta.role };
  });

  const seen = new Set<string>();
  const scored: ScoredJob[] = [];
  for (const { j, role } of details) {
    if (!j || j.status !== "active") continue;
    const dedupe = `${j.company}|${j.title}`.toLowerCase();
    if (seen.has(dedupe)) continue;
    seen.add(dedupe);
    scored.push(scoreJob(cv, prefs, j, role));
  }
  const rank = (a: ScoredJob, b: ScoredJob) => b.score - a.score || Number(b.honesty.salaryStated) - Number(a.honesty.salaryStated);
  scored.sort(rank);
  const quota = Math.ceil(size / Math.max(roles.length, 1));
  const chosen = new Set<ScoredJob>();
  for (const role of roles) for (const j of scored.filter((x) => x.role === role).slice(0, quota)) chosen.add(j);
  for (const j of scored) if (chosen.size < size) chosen.add(j);
  return { jobs: [...chosen].sort(rank).slice(0, size), considered: pool.size };
}

export async function sampleCandidate() {
  const found = await callTool<{ results: { id: number }[] }>("search_candidates", { query: "backend", skills: ["Java", "Kafka"], limit: 5 });
  const c = await callTool<any>("get_candidate", { candidate_id: found.results[0].id, applications_limit: 20 });
  return {
    name: c.name as string,
    cv: { skills: c.skills as string[], years: c.total_experience_yrs as number, headline: c.headline as string },
    prefs: { roles: [c.headline as string], cities: (c.preferred_cities ?? []) as string[], workModes: [] as string[] },
    applications: (c.recent_applications ?? []) as { job_id: number; title: string; company: string; status: string; applied_on: string }[],
  };
}

export { splitSkills };
