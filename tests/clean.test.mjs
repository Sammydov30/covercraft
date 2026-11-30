// Unit tests for the output cleaner, using Node's built-in test runner.

import assert from "node:assert/strict";
import { test } from "node:test";
import { cleanText } from "../lib/clean.js";

test("replaces narrow no-break space (U+202F) with a normal space", () => {
  assert.equal(cleanText("GPA 4.58"), "GPA 4.58");
  assert.equal(cleanText("Django + React"), "Django + React");
});

test("removes zero-width characters and BOM", () => {
  assert.equal(cleanText("a​b﻿c"), "abc");
});

test("turns em and en dashes into a spaced hyphen", () => {
  assert.equal(cleanText("iteration—skills"), "iteration - skills");
  assert.equal(cleanText("2020–2024"), "2020 - 2024");
});

test("straightens smart quotes and ellipsis", () => {
  assert.equal(cleanText("“Hello” ‘hi’…"), '"Hello" \'hi\'...');
});

test("collapses doubled spaces left behind", () => {
  assert.equal(cleanText("a  b"), "a b");
});
