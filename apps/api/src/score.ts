export type Cv = { skills: string[]; years?: number; headline?: string };
export type Prefs = { roles: string[]; cities: string[]; workModes: string[] };

export type RawJob = {
  id: number; title: string; company: string; description: string;
  skills: string[]; cities: string[]; work_mode: string | null; status: string;
  min_experience_yrs: number | null; max_experience_yrs: number | null;
  min_salary_lpa: number | null; max_salary_lpa: number | null;
  salary_disclosed: number | null; posted_at?: string; applications_count?: number;
};

export type Honesty = { salaryStated: boolean; stackSpecific: boolean; notes: string[] };
export type ScoredJob = {
  id: number; title: string; company: string; cities: string[]; workMode: string | null;
  minExp: number | null; maxExp: number | null; minSalary: number | null; maxSalary: number | null;
  postedAt?: string; status: string; applicationsCount: number; role: string;
  score: number; band: "strong" | "partly" | "stretch"; reason: string;
  matched: string[]; missing: string[]; niceMatched: string[]; niceMissing: string[];
  honesty: Honesty; description: string; url: string | null;
};

const MUST = /\s*\(must-have\)\s*$/i;
const tokens = (s: string) => new Set(s.toLowerCase().split(/[^a-z0-9+#]+/).filter(Boolean).map((w) => (w.length > 3 ? w.replace(/s$/, "") : w)));
function sameSkill(a: Set<string>, b: Set<string>): boolean {
  const [small, big] = a.size <= b.size ? [a, b] : [b, a];
  return small.size > 0 && [...small].every((w) => big.has(w));
}
const cityKey = (s: string) => s.toLowerCase().replace(/bengaluru|bangalore/g, "bangalore").replace(/[^a-z]/g, "");

export function splitSkills(raw: string[]): { must: string[]; nice: string[] } {
  const must: string[] = [], nice: string[] = [];
  for (const s of raw) (MUST.test(s) ? must : nice).push(s.replace(MUST, "").trim());
  return { must, nice };
}

/** The MCP job records carry no apply URL. Set APPLY_URL_TEMPLATE (with {id}) only for a pattern verified to open the job. */
export function applyUrl(id: number): string | null {
  const template = process.env.APPLY_URL_TEMPLATE;
  return template ? template.replace("{id}", String(id)) : null;
}

function experienceFit(years: number | undefined, min: number | null, max: number | null): number {
  if (years === undefined || min === null || max === null) return 1;
  if (years >= min && years <= max) return 1;
  if (years < min) return Math.max(0.2, 1 - 0.25 * (min - years));
  return Math.max(0.5, 1 - 0.1 * (years - max));
}

function locationFit(prefs: Prefs, cities: string[], mode: string | null): number {
  let fit = 1;
  if (prefs.cities.length) {
    const wanted = prefs.cities.map(cityKey);
    const ok = cities.some((c) => /anywhere/i.test(c) || wanted.some((w) => cityKey(c).includes(w) || w.includes(cityKey(c))));
    if (!ok && mode !== "Remote") fit = 0.5;
  }
  if (prefs.workModes.length && mode && !prefs.workModes.includes(mode)) fit *= 0.7;
  return fit;
}

export function honesty(j: RawJob, mustCount: number): Honesty {
  const notes: string[] = [];
  const salaryStated = j.salary_disclosed === 1 && ((j.min_salary_lpa ?? 0) > 0 || (j.max_salary_lpa ?? 0) > 0);
  const stackSpecific = j.skills.length >= 4 && mustCount >= 1;
  if (!salaryStated) notes.push("Salary not stated");
  if (!stackSpecific) notes.push(j.skills.length < 4 ? `Stack vague: only ${j.skills.length} skills listed` : "No must-have skills marked");
  if (j.min_experience_yrs !== null && j.max_experience_yrs !== null && j.max_experience_yrs - j.min_experience_yrs > 5)
    notes.push(`Wide experience range (${j.min_experience_yrs}-${j.max_experience_yrs} yrs)`);
  if (j.description.length < 300) notes.push("Very short description");
  if (j.status !== "active") notes.push("Job is closed");
  return { salaryStated, stackSpecific, notes };
}

export function scoreJob(cv: Cv, prefs: Prefs, j: RawJob, role: string): ScoredJob {
  const have = cv.skills.map(tokens);
  const owns = (s: string) => { const t = tokens(s); return have.some((h) => sameSkill(h, t)); };
  const { must, nice } = splitSkills(j.skills);
  const matched = must.filter(owns);
  const missing = must.filter((s) => !owns(s));
  const niceMatched = nice.filter(owns);
  const niceMissing = nice.filter((s) => !owns(s));

  const mustRatio = must.length ? matched.length / must.length : null;
  const niceRatio = nice.length ? niceMatched.length / nice.length : null;
  const skill = mustRatio !== null ? 0.8 * mustRatio + 0.2 * (niceRatio ?? mustRatio) : (niceRatio ?? 0.5);
  const exp = experienceFit(cv.years, j.min_experience_yrs, j.max_experience_yrs);
  const loc = locationFit(prefs, j.cities, j.work_mode);

  let score = Math.round(10 * (0.7 * skill + 0.2 * exp + 0.1 * loc));
  if (missing.length > 0) score = Math.min(score, 8);
  if (mustRatio !== null && mustRatio < 0.5) score = Math.min(score, 6);
  score = Math.max(0, Math.min(10, score));

  const parts: string[] = [];
  if (must.length) parts.push(`You match ${matched.length} of ${must.length} must-haves${matched.length ? ` (${matched.slice(0, 3).join(", ")})` : ""}.`);
  else parts.push("The posting marks no must-have skills.");
  if (missing.length) parts.push(`Missing: ${missing.slice(0, 3).join(", ")}${missing.length > 3 ? ` +${missing.length - 3}` : ""}.`);
  if (exp < 1 && j.min_experience_yrs !== null) parts.push(`Asks ${j.min_experience_yrs}-${j.max_experience_yrs} yrs; you have ${cv.years}.`);

  return {
    id: j.id, title: j.title, company: j.company, cities: j.cities, workMode: j.work_mode,
    minExp: j.min_experience_yrs, maxExp: j.max_experience_yrs,
    minSalary: j.min_salary_lpa, maxSalary: j.max_salary_lpa,
    postedAt: j.posted_at, status: j.status, applicationsCount: j.applications_count ?? 0, role,
    score, band: score >= 8 ? "strong" : score >= 6 ? "partly" : "stretch", reason: parts.join(" "),
    matched, missing, niceMatched, niceMissing,
    honesty: honesty(j, must.length), description: j.description, url: applyUrl(j.id),
  };
}
