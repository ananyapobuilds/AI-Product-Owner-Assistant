import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: import.meta.env.VITE_GEMINI_API_KEY,
});

// Primary model used for generation. gemini-flash-lite-latest is used as a
// fallback only when the primary model is temporarily unavailable (e.g.
// overloaded / 503) — confirmed live against this API key to respond in
// under a second even while gemini-flash-latest was severely congested.
// (gemini-2.5-flash was previously used here but has since been retired
// for this API key — it now 404s — so it was replaced.)
const PRIMARY_MODEL = "gemini-flash-latest";
const FALLBACK_MODEL = "gemini-flash-lite-latest";

// Total attempts on the primary model (1 initial + up to 2 retries) before
// falling back to the alternate model.
const MAX_ATTEMPTS = 3;
const INITIAL_BACKOFF_MS = 500;

// Each individual attempt (primary or fallback) is capped so a slow/hung
// request can't leave the user waiting indefinitely. Sized so the worst
// case across all attempts (3 primary + 1 fallback, plus backoff) stays
// under ~30 seconds end to end: 7s + 0.5s + 7s + 1s + 7s + 7s = 29.5s.
const ATTEMPT_TIMEOUT_MS = 7000;

const FRIENDLY_ERROR_MESSAGE =
  "I couldn't generate your user story right now. Please try again in a moment.";

// Detects temporary/availability errors worth retrying (Gemini 503
// UNAVAILABLE, 429 RESOURCE_EXHAUSTED, an attempt that hit our own
// timeout, or a transient network failure) as opposed to permanent errors
// (bad request, auth, etc.) that won't succeed on retry.
function isRetryableError(error) {
  const status = error?.status;
  const message = typeof error?.message === "string" ? error.message : "";
  return (
    status === 503 ||
    status === 429 ||
    message.includes("UNAVAILABLE") ||
    message.includes("RESOURCE_EXHAUSTED") ||
    error?.name === "AbortError" ||
    error instanceof TypeError
  );
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function callModel(model, prompt) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), ATTEMPT_TIMEOUT_MS);

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: { abortSignal: controller.signal },
    });
    return response.text;
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function generateUserStory(prompt) {
  // Try the primary model, retrying transient failures (including a slow
  // request that hit our per-attempt timeout) with a short exponential
  // backoff before giving up on it.
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      return await callModel(PRIMARY_MODEL, prompt);
    } catch (error) {
      console.error(`Gemini generation attempt ${attempt} (${PRIMARY_MODEL}) failed:`, error);

      if (!isRetryableError(error)) {
        throw new Error(FRIENDLY_ERROR_MESSAGE);
      }
      if (attempt < MAX_ATTEMPTS) {
        await wait(INITIAL_BACKOFF_MS * 2 ** (attempt - 1));
      }
    }
  }

  // Primary model kept failing (or timing out) — fall back to a
  // known-supported alternate model once before giving up.
  try {
    return await callModel(FALLBACK_MODEL, prompt);
  } catch (fallbackError) {
    console.error(`Gemini generation fallback (${FALLBACK_MODEL}) failed:`, fallbackError);
    throw new Error(FRIENDLY_ERROR_MESSAGE);
  }
}
