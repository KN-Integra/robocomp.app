export const CONTACT_RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000
export const CONTACT_RATE_LIMIT_MAX_REQUESTS = 5
export const CONTACT_RATE_LIMIT_MAX_KEYS = 5000

export interface RateLimitCheckResult {
  allowed: boolean
  retryAfterSeconds: number
}

export interface ContactRateLimiter {
  check(key: string, now?: number): RateLimitCheckResult
  reset(): void
}

/**
 * Creates a sliding-window in-memory rate limiter keyed by client identifier (e.g. IP address).
 *
 * @param {object} [options] Limiter thresholds
 * @param {number} [options.windowMs] Sliding window size in milliseconds
 * @param {number} [options.maxRequests] Maximum allowed requests per key within window
 * @param {number} [options.maxKeys] Maximum tracked keys before evicting stale/oldest entries
 * @returns {ContactRateLimiter} Rate limiter instance
 */
export function createContactRateLimiter(options?: {
  windowMs?: number
  maxRequests?: number
  maxKeys?: number
}): ContactRateLimiter {
  const windowMs = options?.windowMs ?? CONTACT_RATE_LIMIT_WINDOW_MS
  const maxRequests = options?.maxRequests ?? CONTACT_RATE_LIMIT_MAX_REQUESTS
  const maxKeys = options?.maxKeys ?? CONTACT_RATE_LIMIT_MAX_KEYS

  const entries = new Map<string, number[]>()

  function pruneStale(now: number) {
    const cutoff = now - windowMs
    for (const [key, timestamps] of entries.entries()) {
      const active = timestamps.filter((ts) => ts > cutoff)
      if (active.length === 0) {
        entries.delete(key)
      } else if (active.length !== timestamps.length) {
        entries.set(key, active)
      }
    }
  }

  return {
    check(key: string, now = Date.now()): RateLimitCheckResult {
      const normalizedKey = key.trim() || 'unknown'
      const cutoff = now - windowMs
      const existing = entries.get(normalizedKey) ?? []
      const active = existing.filter((ts) => ts > cutoff)

      if (active.length >= maxRequests) {
        const oldest = active[0]
        const remainingMs = Math.max(0, oldest + windowMs - now)
        entries.set(normalizedKey, active)
        return {
          allowed: false,
          retryAfterSeconds: Math.max(1, Math.ceil(remainingMs / 1000))
        }
      }

      if (!entries.has(normalizedKey) && entries.size >= maxKeys) {
        pruneStale(now)
        if (entries.size >= maxKeys) {
          const oldestKey = entries.keys().next().value
          if (oldestKey !== undefined) {
            entries.delete(oldestKey)
          }
        }
      }

      active.push(now)
      entries.set(normalizedKey, active)

      return {
        allowed: true,
        retryAfterSeconds: 0
      }
    },

    reset() {
      entries.clear()
    }
  }
}

export const contactRateLimiter = createContactRateLimiter()
