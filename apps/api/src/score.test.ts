import { test } from "node:test";
import assert from "node:assert/strict";
import { scoreJob, splitSkills, type RawJob } from "./score.ts";

const job = (over: Partial<RawJob> = {}): RawJob => ({
  id: 1, title: "Backend Engineer", company: "Sample", description: "x".repeat(400),
  skills: ["Java (must-have)", "Kafka (must-have)", "Kubernetes (must-have)", "SQL"],
  cities: ["Bengaluru / Bangalore"], work_mode: "Hybrid", status: "active",
  min_experience_yrs: 3, max_experience_yrs: 6, min_salary_lpa: 20, max_salary_lpa: 30, salary_disclosed: 1, ...over,
});
const prefs = { roles: [], cities: [], workModes: [] };

test("splits must-have tags", () => {
  assert.deepEqual(splitSkills(["Java (must-have)", "SQL"]), { must: ["Java"], nice: ["SQL"] });
});
test("missing a must-have caps the score and is listed", () => {
  const r = scoreJob({ skills: ["Java", "Kafka", "SQL"], years: 4 }, prefs, job(), "Backend");
  assert.deepEqual(r.missing, ["Kubernetes"]);
  assert.ok(r.score <= 8);
  assert.match(r.reason, /Missing: Kubernetes/);
});
test("full match scores high", () => {
  const r = scoreJob({ skills: ["Java", "Kafka", "Kubernetes", "SQL"], years: 4 }, prefs, job(), "Backend");
  assert.ok(r.score >= 9);
  assert.equal(r.band, "strong");
});
test("under half the must-haves is a stretch", () => {
  const r = scoreJob({ skills: ["Java"], years: 4 }, prefs, job(), "Backend");
  assert.ok(r.score <= 6);
  assert.equal(r.band, "stretch");
});
test("honesty flags undisclosed salary and thin stack", () => {
  const r = scoreJob({ skills: [], years: 4 }, prefs, job({ salary_disclosed: 0, skills: ["Java"], description: "short" }), "Backend");
  assert.equal(r.honesty.salaryStated, false);
  assert.ok(r.honesty.notes.some((n) => n.startsWith("Stack vague")));
  assert.ok(r.honesty.notes.includes("Very short description"));
});
test("wrong city lowers fit unless remote", () => {
  const p = { roles: [], cities: ["Pune"], workModes: [] };
  const a = scoreJob({ skills: ["Java", "Kafka", "Kubernetes"], years: 4 }, p, job(), "B");
  const b = scoreJob({ skills: ["Java", "Kafka", "Kubernetes"], years: 4 }, p, job({ work_mode: "Remote" }), "B");
  assert.ok(b.score >= a.score);
});
test("word-level matching: Microservice matches Microservices Architecture, Java does not match Javascript", () => {
  const j = job({ skills: ["Microservices Architecture (must-have)", "Javascript (must-have)"] });
  const r = scoreJob({ skills: ["Microservice", "Java"], years: 4 }, prefs, j, "B");
  assert.deepEqual(r.matched, ["Microservices Architecture"]);
  assert.deepEqual(r.missing, ["Javascript"]);
});
