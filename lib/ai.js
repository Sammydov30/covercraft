// Calls an OpenAI-compatible chat API to generate the cover letter.
// The key is stored in chrome.storage and sent straight to the provider.

export async function generateCoverLetter(settings, system, user) {
  if (!settings.apiKey) {
    throw new Error("No API key set. Open Settings (⚙) and add one.");
  }

  let response;
  try {
    response = await fetch(`${settings.baseUrl.replace(/\/+$/, "")}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${settings.apiKey}`,
      },
      body: JSON.stringify({
        model: settings.model,
        temperature: 0.6,
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
      }),
    });
  } catch (err) {
    throw new Error(`Couldn't reach the AI provider: ${err.message}`);
  }

  if (!response.ok) {
    let detail = `Request failed (HTTP ${response.status}).`;
    try {
      const body = await response.json();
      detail = body?.error?.message ?? detail;
    } catch {
      /* non-JSON error body */
    }
    throw new Error(detail);
  }

  const data = await response.json();
  const text = data?.choices?.[0]?.message?.content?.trim();
  if (!text) throw new Error("The AI returned an empty response.");
  return text;
}
