import { test } from "node:test";
import assert from "node:assert/strict";
import { findRole } from "./resume.ts";

test("findRole reads the first job title in the resume", () => {
  assert.equal(findRole("Anurag\nSenior Backend Engineer with 6 years of Java"), "Senior Backend Engineer");
  assert.equal(findRole("Profile. Product Manager at Acme. Python"), "Product Manager");
  assert.equal(findRole("Built things with Java and Kafka"), undefined);
});
