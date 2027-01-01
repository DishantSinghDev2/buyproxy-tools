import { isIP } from 'net'

/**
 * The visitor's address as Render's proxy passes it on: the first entry of X-Forwarded-For, the same one the API routes
 * read. Empty when there is none (local development without a proxy in front).
 */
export function visitorIp(headers: Headers): string {
  const ip = headers.get('x-forwarded-for')?.split(',')[0].trim() || headers.get('x-real-ip')?.trim() || ''
  return isIP(ip) ? ip : ''
}
