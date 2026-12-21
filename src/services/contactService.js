import { DomainError } from "../lib/errors.js";
import { createRateLimiter } from "../lib/rateLimit.js";
import { validateContactMessage } from "../domain/contactMessage.js";
import { appendMessage } from "../repositories/messageStore.js";

const defaultLimiter = createRateLimiter({ limit: 5, windowMs: 60 * 60 * 1000, now: Date.now });

export async function sendMessage({ input, ip, now = Date.now, storage, store, limiter } = {}) {
  const selectedLimiter = limiter ?? defaultLimiter;
  const selectedStorage = store ?? storage ?? appendMessage;
  const rateResult = typeof selectedLimiter === "function"
    ? selectedLimiter(ip || "unknown")
    : (typeof selectedLimiter.take === "function"
      ? selectedLimiter.take(ip || "unknown")
      : selectedLimiter.check(ip || "unknown"));
  if (!rateResult.allowed) {
    const error = new DomainError(
      "RATE_LIMITED",
      "Too many messages. Please try again later.",
      undefined,
    );
    error.retryAfterSeconds = rateResult.retryAfterSeconds;
    throw error;
  }

  const source = input && typeof input === "object" ? input : {};
  if (source.website !== undefined && source.website !== null && String(source.website).trim() !== "") {
    return { ok: true };
  }

  const clean = validateContactMessage(source);
  await selectedStorage(clean, typeof now === "function" ? { now } : { now: () => now });
  return { ok: true };
}

export function createContactService({ storage, store, limiter, rateLimiter, now } = {}) {
  const selectedStorage = store ?? storage ?? appendMessage;
  const selectedLimiter = limiter ?? rateLimiter ?? createRateLimiter({
    limit: 5,
    windowMs: 60 * 60 * 1000,
    now: now ?? Date.now,
  });
  return {
    sendMessage: (options = {}) => sendMessage({
      ...options,
      storage: selectedStorage,
      limiter: selectedLimiter,
      now: options.now ?? now,
    }),
  };
}
