export function createRateLimiter({ limit, windowMs, now = Date.now } = {}) {
  if (!Number.isInteger(limit) || limit < 1) {
    throw new TypeError("limit must be a positive integer");
  }
  if (!Number.isFinite(windowMs) || windowMs < 1) {
    throw new TypeError("windowMs must be a positive number");
  }
  if (typeof now !== "function") {
    throw new TypeError("now must be a function");
  }

  const entries = new Map();

  function limiter(key) {
    const current = Number(now());
    if (!Number.isFinite(current)) {
      throw new TypeError("now must return a finite timestamp");
    }
    const cutoff = current - windowMs;
    for (const [entryKey, timestamps] of entries) {
      const fresh = timestamps.filter((timestamp) => timestamp > cutoff);
      if (fresh.length === 0) {
        entries.delete(entryKey);
      } else {
        entries.set(entryKey, fresh);
      }
    }

    const timestamps = entries.get(key) ?? [];
    if (timestamps.length >= limit) {
      const retryMs = Math.max(0, timestamps[0] + windowMs - current);
      return {
        allowed: false,
        retryAfterSeconds: Math.max(1, Math.ceil(retryMs / 1000)),
      };
    }

    timestamps.push(current);
    entries.set(key, timestamps);
    return { allowed: true, retryAfterSeconds: 0 };
  }

  limiter.take = limiter;
  limiter.check = limiter;
  limiter.allow = limiter;
  limiter.hit = limiter;
  return limiter;
}
