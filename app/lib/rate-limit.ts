import type { NextRequest } from 'next/server'

/**
 * A small in-memory limit per visitor IP for the API routes that query other services (DNS blocklists, DNS-over-HTTPS),
 * so one script can't turn this server into a query cannon. One server instance, so memory is enough.
 */
const buckets = new Map<string, { count: number; reset: number }>()

export function clientIp(req: NextRequest): string {
  return req.headers.get('x-forwarded-for')?.split(',')[0].trim() || req.headers.get('x-real-ip') || 'local'
}

/** True if this visitor may make another call to `route`: at most `max` calls per `windowMs`. */
export function allow(req: NextRequest, route: string, max: number, windowMs = 60_000): boolean {
  const now = Date.now()
  const key = `${route}|${clientIp(req)}`
  const bucket = buckets.get(key)
  if (!bucket || bucket.reset <= now) {
    if (buckets.size > 20_000) for (const [k, b] of buckets) if (b.reset <= now) buckets.delete(k)
    buckets.set(key, { count: 1, reset: now + windowMs })
    return true
  }
  bucket.count++
  return bucket.count <= max
}
