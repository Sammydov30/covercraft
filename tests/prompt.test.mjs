// Unit tests for the pure prompt builders, using Node's built-in test runner.

import assert from "node:assert/strict";
import { test } from "node:test";
import { systemPrompt, userPrompt } from "../lib/prompt.js";

test("systemPrompt includes the chosen tone", () => {
  assert.match(systemPrompt("enthusiastic"), /Tone: enthusiastic/);
});

test("systemPrompt forbids inventing experience", () => {
  assert.match(systemPrompt(), /Never invent/i);
});

test("userPrompt includes the CV and job description", () => {
  const out = userPrompt({ cv: "MY-CV-TEXT", jobDescription: "THE-JOB" });
  assert.ok(out.includes("MY-CV-TEXT"));
  assert.ok(out.includes("THE-JOB"));
});

test("userPrompt includes name and contact when provided", () => {
  const out = userPrompt({
    cv: "cv",
    jobDescription: "jd",
    profile: { name: "Ada Lovelace", email: "ada@x.com", phone: "123" },
  });
  assert.match(out, /Ada Lovelace/);
  assert.match(out, /ada@x\.com \| 123/);
});

test("userPrompt omits contact line when no contact given", () => {
  const out = userPrompt({ cv: "cv", jobDescription: "jd", profile: { name: "Sam" } });
  assert.ok(!out.includes("Contact:"));
});
