const URL_ = process.env.HIRIST_MCP_URL ?? "";
const KEY = process.env.HIRIST_MCP_KEY ?? "";
const TTL_MS = 15 * 60 * 1000;
const MAX_CACHE = 600;

let sessionId: string | undefined;
let ready: Promise<void> | undefined;
let nextId = 10;
const cache = new Map<string, { at: number; value: unknown }>();

class RateLimited extends Error {
  constructor(readonly waitMs: number) { super("hirist MCP 429"); }
}

const MAX_PARALLEL = 4;
let active = 0;
const waiting: (() => void)[] = [];
async function slot<T>(fn: () => Promise<T>): Promise<T> {
  if (active >= MAX_PARALLEL) await new Promise<void>((r) => waiting.push(r));
  active++;
  try { return await fn(); } finally { active--; waiting.shift()?.(); }
}

async function post(body: Record<string, unknown>, expectReply = true): Promise<any> {
  const res = await fetch(URL_, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
      Authorization: `Bearer ${KEY}`,
      ...(sessionId ? { "Mcp-Session-Id": sessionId } : {}),
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(30_000),
  });
  sessionId = res.headers.get("mcp-session-id") ?? sessionId;
  const text = await res.text();
  if (res.status === 429) throw new RateLimited(Number(res.headers.get("retry-after")) * 1000 || 0);
  if (!res.ok) throw new Error(`hirist MCP ${res.status}`);
  if (!expectReply || !text.trim()) return null;
  const line = text.split("\n").find((l) => l.startsWith("data:"));
  return JSON.parse(line ? line.slice(5) : text);
}

function init(): Promise<void> {
  ready ??= (async () => {
    await post({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-03-26", capabilities: {}, clientInfo: { name: "swipehire-api", version: "0.0.0" } } });
    await post({ jsonrpc: "2.0", method: "notifications/initialized" }, false);
  })().catch((e) => { ready = undefined; throw e; });
  return ready;
}

export async function callTool<T = any>(name: string, args: Record<string, unknown> = {}): Promise<T> {
  const key = name + JSON.stringify(args);
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.value as T;

  const run = async () => {
    await init();
    const r = await post({ jsonrpc: "2.0", id: nextId++, method: "tools/call", params: { name, arguments: args } });
    if (r?.error) throw new Error(`hirist MCP tool ${name}: ${r.error.message ?? "error"}`);
    if (r.result?.isError) throw new Error(`hirist MCP tool ${name} failed`);
    if (r.result?.structuredContent) return r.result.structuredContent;
    const text = (r.result?.content ?? []).map((c: { text?: string }) => c.text ?? "").join("\n");
    return JSON.parse(text);
  };
  let value: T | undefined;
  for (let attempt = 1; value === undefined; attempt++) {
    try { value = await slot(run); }
    catch (e) {
      if (attempt >= 3) throw e;
      if (e instanceof RateLimited) await new Promise((r) => setTimeout(r, Math.min(e.waitMs || 1500 * attempt, 8000)));
      else { sessionId = undefined; ready = undefined; }
    }
  }

  cache.set(key, { at: Date.now(), value });
  if (cache.size > MAX_CACHE) cache.delete(cache.keys().next().value as string);
  return value;
}
