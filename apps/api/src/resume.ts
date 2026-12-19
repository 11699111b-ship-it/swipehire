import mammoth from "mammoth";
import { extractText, getDocumentProxy } from "unpdf";
import { callTool } from "./mcp.ts";
import type { Cv } from "./score.ts";

const MAX_BYTES = 5 * 1024 * 1024;

export async function fileToText(buf: Uint8Array, name: string): Promise<string> {
  if (buf.byteLength > MAX_BYTES) throw new HttpError(413, "File is larger than 5 MB.");
  const lower = name.toLowerCase();
  if (lower.endsWith(".pdf")) {
    const pdf = await getDocumentProxy(buf);
    const { text } = await extractText(pdf, { mergePages: true });
    return text;
  }
  if (lower.endsWith(".docx")) {
    const { value } = await mammoth.extractRawText({ buffer: Buffer.from(buf) });
    return value;
  }
  if (lower.endsWith(".txt")) return new TextDecoder().decode(buf);
  throw new HttpError(415, "Use a PDF, Word (.docx) or text file.");
}

export class HttpError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

async function vocabulary(): Promise<string[]> {
  const rows = await callTool<{ skill: string }[]>("list_reference_data", { type: "skills", limit: 500 });
  return rows.map((r) => r.skill);
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export function findSkills(text: string, vocab: string[]): string[] {
  const found: string[] = [];
  for (const skill of vocab) {
    if (skill.length < 2) continue;
    const re = new RegExp(`(^|[^A-Za-z0-9+#])${escape(skill)}($|[^A-Za-z0-9+#])`, skill.length <= 3 ? "" : "i");
    if (re.test(text)) found.push(skill);
  }
  return found;
}

export function findYears(text: string): number | undefined {
  const nums = [...text.matchAll(/(\d{1,2}(?:\.\d)?)\s*\+?\s*(?:years|yrs)\b/gi)].map((m) => Number(m[1])).filter((n) => n > 0 && n <= 40);
  return nums.length ? Math.max(...nums) : undefined;
}

const TITLE = /\b((?:senior|sr\.?|junior|jr\.?|lead|staff|principal|associate|chief)\s+)?(?:[a-z0-9/+#.-]+\s+){0,3}(engineer|developer|architect|manager|scientist|analyst|designer|consultant|programmer|lead)\b/i;

export function findRole(text: string): string | undefined {
  for (const line of text.split(/\n|\. |\|/).slice(0, 40)) {
    const m = line.match(TITLE);
    if (m) return m[0].trim().replace(/\s+/g, " ").replace(/^\w/, (c) => c.toUpperCase());
  }
  return undefined;
}

export async function parseResumeText(text: string): Promise<Cv & { chars: number }> {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length < 200) throw new HttpError(422, "That file has almost no readable text. It may be a scanned image.");
  const skills = findSkills(clean, await vocabulary());
  return { skills, years: findYears(clean), headline: findRole(text), chars: clean.length };
}
