import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { parseResumeText } from "./resume.ts";
import type { Cv, ScoredJob } from "./score.ts";

const SNAPSHOT = new URL("../data/demo-deck.json", import.meta.url).pathname;

export const DEMO_NAME = "Aarav Mehta";

export const DEMO_RESUME = `Aarav Mehta
Senior Backend Engineer | Bengaluru, India

Summary
Backend engineer with 5 years of experience building high-throughput Java and Spring Boot microservices for payments and logistics products. Comfortable owning a service from design to production on AWS.

Experience
Senior Backend Engineer, 2022 to present
- Designed and ran 12 microservices in Java and Spring Boot handling 4 million requests a day.
- Moved order events to Kafka, cutting checkout latency by 38 percent.
- Containerised services with Docker and deployed on Kubernetes (EKS) with Jenkins CI/CD pipelines.
- Tuned PostgreSQL and Redis caching, reducing database load by 45 percent.
- Mentored three engineers and led code reviews.

Backend Engineer, 2020 to 2022
- Built REST APIs in Java for a logistics platform using MySQL and Spring.
- Wrote unit and integration tests with JUnit, used Git branching and pull requests daily.

Skills
Java, Spring Boot, Microservices Architecture, REST APIs, Kafka, AWS, Docker, Kubernetes, PostgreSQL, MySQL, Redis, Jenkins, CI/CD, Git, JUnit

Education
B.Tech in Computer Science, 2020
`;

export const DEMO_PREFS = {
  roles: ["Senior Backend Engineer", "Platform Engineer"],
  cities: ["Bengaluru", "Hyderabad"],
  workModes: ["Office"] as string[],
};

type Profile = { name: string; cv: Cv; prefs: typeof DEMO_PREFS };
type Snapshot = { savedAt: string; profile: Profile; jobs: ScoredJob[] };

function readSnapshot(): Snapshot | null {
  try { return JSON.parse(readFileSync(SNAPSHOT, "utf8")); } catch { return null; }
}

let profile: Profile | undefined;

export async function demoResume(): Promise<Profile> {
  if (profile) return profile;
  try {
    const cv = await parseResumeText(DEMO_RESUME);
    profile = { name: DEMO_NAME, cv: { skills: cv.skills, years: cv.years, headline: cv.headline }, prefs: DEMO_PREFS };
  } catch (e) {
    const snap = readSnapshot();
    if (!snap) throw e;
    profile = snap.profile;
  }
  return profile;
}

export async function isDemo(cv: Cv): Promise<boolean> {
  const key = (c: Cv) => [...c.skills].sort().join("|");
  return key(cv) === key((await demoResume()).cv);
}

export async function saveSnapshot(jobs: ScoredJob[]) {
  mkdirSync(dirname(SNAPSHOT), { recursive: true });
  const snap: Snapshot = { savedAt: new Date().toISOString(), profile: await demoResume(), jobs };
  writeFileSync(SNAPSHOT, JSON.stringify(snap));
}

export const loadSnapshot = readSnapshot;
