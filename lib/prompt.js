// Builds the prompt for the cover letter. Pure functions (no browser APIs), so
// they're unit-tested in tests/prompt.test.mjs.

// The system prompt enforces the most important rule: DON'T invent experience.
export function systemPrompt(tone = "professional") {
  return (
    "You are an expert career writer. Write a tailored, compelling, ATS-friendly " +
    "cover letter for the given job, grounded ONLY in the candidate's real CV. " +
    "Never invent employers, job titles, degrees, dates, or metrics that are not " +
    "in the CV. Keep it to 3-4 short paragraphs: a greeting, why they fit the " +
    "role (citing real CV details), what they bring, and a brief sign-off. " +
    "Be specific, not generic. Output ONLY the cover letter text. " +
    "Use plain ASCII punctuation only: straight quotes and simple hyphens. " +
    "Do NOT use em dashes (—), en dashes, smart/curly quotes, or special " +
    "spaces. " +
    `Tone: ${tone}.`
  );
}

export function userPrompt({ cv, jobDescription, profile = {} }) {
  const lines = [];
  if (profile.name) lines.push(`Candidate name: ${profile.name}`);

  const contact = [profile.email, profile.phone].filter(Boolean).join(" | ");
  if (contact) lines.push(`Contact: ${contact}`);

  if (profile.notes) lines.push(`Extra notes to weave in if relevant: ${profile.notes}`);

  lines.push("", "CANDIDATE CV:", cv, "", "JOB DESCRIPTION:", jobDescription, "");
  lines.push("Write the tailored cover letter now.");
  return lines.join("\n");
}
