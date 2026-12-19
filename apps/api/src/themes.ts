// Merge variant skill names into themes, the jobagent way (gaps.py): one model
// call, the model returns index numbers only, code keeps the jobs' own words.
export type Kind = "skill" | "experience" | "domain" | "credential" | "other";
export type Theme = { name: string; kind: Kind; members: string[] };

const KINDS = new Set<Kind>(["skill", "experience", "domain", "credential", "other"]);
const MAX_ITEMS = 120;
const MAX_CACHE = 200;
const cache = new Map<string, Theme[]>();

const SYSTEM = `You organise one job seeker's skill names so they can see what their resume keeps missing or matching.
You get a numbered list. Answer with groups whose members are index numbers from that list. Put every index in exactly one group.
Merge names that the same learning or evidence would cover: "Microservices" and "Microservices Architecture" are one; "AWS" and "Amazon Web Services" are one; "React" and "React.js" are one. Do not merge different tools just because they are related (Java and Spring Boot stay separate).
Name each group in 1-4 words naming the skill itself, never a job or company. kind: skill = tools, technologies, methods; experience = years, seniority, track record; domain = industry knowledge; credential = degrees, certifications; other = anything else.
Reply with JSON only: {"themes":[{"name":"...","kind":"skill","members":[0,3]}]}`;

const solo = (items: string[]): Theme[] => items.map((s) => ({ name: s, kind: "skill", members: [s] }));

export async function groupThemes(raw: string[]): Promise<{ themes: Theme[]; grouped: boolean }> {
  const items = [...new Set(raw.map((s) => s.trim()).filter(Boolean))].sort().slice(0, MAX_ITEMS);
  if (items.length < 2) return { themes: solo(items), grouped: false };
  const key = items.join("|").toLowerCase();
  const hit = cache.get(key);
  if (hit) return { themes: hit, grouped: true };

  const apiKey = process.env.DIVYAM_API_KEY;
  if (!apiKey) return { themes: solo(items), grouped: false };
  try {
    const base = (process.env.DIVYAM_BASE_URL || "https://api.preview.divyam.ai/v1").replace(/\/$/, "");
    const res = await fetch(`${base}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: process.env.DIVYAM_MODEL || "divyam-as/claude-opus-5-5",
        temperature: 0,
        messages: [{ role: "system", content: SYSTEM }, { role: "user", content: items.map((s, i) => `${i}. ${s}`).join("\n") }],
      }),
      signal: AbortSignal.timeout(30_000),
    });
    const body = await res.json();
    const text: string = body.choices?.[0]?.message?.content ?? "";
    const parsed = JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1));
    const used = new Set<number>();
    const themes: Theme[] = [];
    for (const g of parsed.themes ?? []) {
      const idx = (g.members ?? []).filter((i: unknown) => Number.isInteger(i) && (i as number) >= 0 && (i as number) < items.length && !used.has(i as number));
      if (!idx.length) continue;
      idx.forEach((i: number) => used.add(i));
      themes.push({ name: String(g.name ?? items[idx[0]]).slice(0, 60), kind: KINDS.has(g.kind) ? g.kind : "other", members: idx.map((i: number) => items[i]) });
    }
    items.forEach((s, i) => { if (!used.has(i)) themes.push({ name: s, kind: "skill", members: [s] }); });
    cache.set(key, themes);
    if (cache.size > MAX_CACHE) cache.delete(cache.keys().next().value as string);
    return { themes, grouped: true };
  } catch (e) {
    console.error("theme grouping failed", (e as Error).message);
    return { themes: solo(items), grouped: false };
  }
}
