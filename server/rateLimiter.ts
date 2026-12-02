import { createHash } from "node:crypto";
import { pool } from "./db.js";

class RateLimiter {
  constructor(
    private readonly scope: string,
    private readonly maxRequests: number,
    private readonly windowMs: number,
  ) {}

  async consume(identifier: string): Promise<{ allowed: boolean; remaining: number; resetTime: number }> {
    const key = createHash("sha256").update(identifier).digest("hex");
    const result = await pool.query<{ count: number; reset_at: Date }>(
      `INSERT INTO rate_limits (scope, key, count, reset_at)
       VALUES ($1, $2, 1, now() + $3 * interval '1 millisecond')
       ON CONFLICT (scope, key) DO UPDATE SET
         count = CASE WHEN rate_limits.reset_at <= now() THEN 1
                      ELSE LEAST(rate_limits.count + 1, $4 + 1) END,
         reset_at = CASE WHEN rate_limits.reset_at <= now()
                         THEN now() + $3 * interval '1 millisecond'
                         ELSE rate_limits.reset_at END
       RETURNING count, reset_at`,
      [this.scope, key, this.windowMs, this.maxRequests],
    );
    const entry = result.rows[0];
    if (!entry) throw new Error("Failed to update rate limit");

    if (Math.random() < 0.01) {
      await pool.query("DELETE FROM rate_limits WHERE reset_at < now()");
    }

    return {
      allowed: entry.count <= this.maxRequests,
      remaining: Math.max(0, this.maxRequests - entry.count),
      resetTime: new Date(entry.reset_at).getTime(),
    };
  }
}

export const aiRateLimiter = new RateLimiter("ai", 10, 600000);
export const summaryRateLimiter = new RateLimiter("summary", 2, 3600000);
