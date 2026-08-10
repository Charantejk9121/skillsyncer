// A lightweight, client-side throttle on expensive API calls (Gemini
// analysis). This is NOT a security control — anyone can bypass client-side
// code — it exists purely to stop accidental rapid-fire clicking from
// burning through API quota. The actual fix for key-abuse risk is moving the
// Gemini call behind a server-side proxy (see README) where a real rate
// limiter can enforce per-user/per-IP limits server-side.

const WINDOW_MS = 60_000; // 1 minute
const MAX_CALLS_PER_WINDOW = 5;

let callTimestamps: number[] = [];

export function checkRateLimit(): { allowed: boolean; retryAfterSeconds?: number } {
  const now = Date.now();
  callTimestamps = callTimestamps.filter((t) => now - t < WINDOW_MS);

  if (callTimestamps.length >= MAX_CALLS_PER_WINDOW) {
    const oldest = callTimestamps[0];
    const retryAfterSeconds = Math.ceil((WINDOW_MS - (now - oldest)) / 1000);
    return { allowed: false, retryAfterSeconds };
  }

  callTimestamps.push(now);
  return { allowed: true };
}
