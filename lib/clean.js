// Normalizes AI/PDF output to plain, paste-safe text:
//   - fancy Unicode spaces (incl. U+202F narrow no-break space) -> normal space
//   - zero-width characters / BOM -> removed
//   - em/en dashes -> " - "
//   - smart quotes -> straight quotes; ellipsis char -> "..."
// Pure function (no browser APIs), so it is unit-tested in tests/clean.test.mjs.

export function cleanText(input = "") {
  return String(input)
    .replace(/[  -   　]/g, " ") // unicode spaces
    .replace(/[​‌‍⁠﻿]/g, "") // zero-width / BOM
    .replace(/\s*[—–]\s*/g, " - ") // em / en dash
    .replace(/[‘’‚‛]/g, "'") // single smart quotes
    .replace(/[“”„‟]/g, '"') // double smart quotes
    .replace(/…/g, "...") // ellipsis
    .replace(/[ \t]{2,}/g, " ") // collapse runs of spaces
    .replace(/[ \t]+\n/g, "\n") // trim trailing spaces on lines
    .trim();
}
