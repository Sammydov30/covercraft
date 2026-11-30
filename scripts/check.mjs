// A lightweight validator that runs in CI (no dependencies):
//   1. manifest.json is valid JSON with the required MV3 keys
//   2. every .js file passes a syntax check
// This catches the most common "extension won't load" mistakes before shipping.

import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

// 1. Validate the manifest.
const manifest = JSON.parse(readFileSync("manifest.json", "utf8"));
for (const key of ["manifest_version", "name", "version", "action"]) {
  if (!(key in manifest)) throw new Error(`manifest.json is missing "${key}"`);
}
if (manifest.manifest_version !== 3) {
  throw new Error(`Expected Manifest V3, got ${manifest.manifest_version}`);
}
console.log("✓ manifest.json is valid Manifest V3");

// 1b. The vendored pdf.js must be present and complete (the CV PDF reader needs
//     both the library and its worker; a truncated download breaks silently).
for (const [file, min, needle] of [
  ["vendor/pdf.min.mjs", 100_000, "getDocument"],
  ["vendor/pdf.worker.min.mjs", 500_000, null],
]) {
  const src = readFileSync(file, "utf8");
  if (src.length < min) throw new Error(`${file} looks truncated (${src.length} bytes)`);
  if (needle && !src.includes(needle)) throw new Error(`${file} is missing "${needle}"`);
  console.log(`✓ ${file} present (${(src.length / 1024).toFixed(0)} KB)`);
}

// 2. Syntax-check every .js file (package.json has "type": "module").
function collectJs(dir) {
  return readdirSync(dir).flatMap((name) => {
    if (name === "node_modules") return [];
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return collectJs(path);
    return path.endsWith(".js") ? [path] : [];
  });
}

const files = collectJs(".");
for (const file of files) {
  execFileSync("node", ["--check", file]);
  console.log(`✓ ${file}`);
}

console.log(`\nAll good — manifest valid and ${files.length} JS files pass syntax check.`);
