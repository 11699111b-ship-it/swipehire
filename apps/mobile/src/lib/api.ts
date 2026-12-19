import { readAsStringAsync } from 'expo-file-system/legacy';
import type { Cv, Prefs, ScoredJob } from './types';

const BASE = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8790';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${BASE}${path}`, init);
  } catch {
    throw new Error("Couldn't reach the server. Check your connection and try again.");
  }
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error ?? 'Something went wrong. Try again.');
  return body as T;
}

const json = (body: unknown): RequestInit => ({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

export type ParsedResume = { skills: string[]; years?: number; headline?: string; chars: number };

export const parseResumeText = (text: string) => request<ParsedResume>('/resume', json({ text }));

export async function parseResumeFile(file: { uri: string; name: string; mimeType?: string; webFile?: File }) {
  if (file.webFile) {
    const form = new FormData();
    form.append('file', file.webFile, file.name);
    return request<ParsedResume>('/resume', { method: 'POST', body: form });
  }
  // Multipart uploads of file:// URIs fail on iOS before reaching the server; send the bytes as base64 JSON.
  const fileBase64 = await readAsStringAsync(file.uri, { encoding: 'base64' });
  return request<ParsedResume>('/resume', json({ fileBase64, name: file.name }));
}

export type Sample = { name: string; cv: Cv; prefs: { roles: string[]; cities: string[]; workModes: string[] }; applications: { job_id: number; title: string; company: string; status: string; applied_on: string }[] };
export const demoResume = () => request<Sample>('/demo-resume', { method: 'POST' });
export const sampleCandidate = () => request<Sample>('/sample-candidate', { method: 'POST' });

export type DeckResponse = { jobs: ScoredJob[]; considered: number; ms: number; source: string };
export const fetchDeck = (cv: Cv, prefs: Prefs) =>
  request<DeckResponse>('/deck', json({ cv: { skills: cv.skills, years: cv.years, headline: cv.headline }, prefs: { roles: prefs.roles.filter((r) => !prefs.pausedRoles.includes(r)), cities: prefs.cities, workModes: prefs.workModes } }));

export type Persona = 'hr' | 'manager';
export const voiceAgent = (job: { id: number; matched: string[]; missing: string[] }, persona: Persona, cv: Cv | null) =>
  request<{ agentId: string; url: string; name: string; title: string }>('/voice-agent', json({ jobId: job.id, persona, matched: job.matched, missing: job.missing, years: cv?.years, skills: cv?.skills ?? [], headline: cv?.headline }));

export const fetchThemes = (items: string[]) => request<{ themes: { name: string; kind: string; members: string[] }[]; grouped: boolean }>('/themes', json({ items }));
