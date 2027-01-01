import type { MetadataRoute } from 'next'
import { siteUrl } from './lib/site'

/**
 * The API routes the tool pages call while they load. Google renders pages with their scripts, and a blocked call
 * leaves the page empty for it: the My IP page showed Google "Error" instead of an IP address. The longest matching
 * rule wins, so these Allow lines beat `Disallow: /api/`; the routes that do real work on request stay blocked.
 * next.config.ts marks every API answer noindex, so none of them becomes a search result of its own.
 */
const PAGE_DATA = ['/api/my-ip', '/api/user-agent', '/api/proxy-judge', '/api/dns-check', '/api/public-key']

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: ['/', ...PAGE_DATA], disallow: '/api/' }],
    sitemap: siteUrl('/sitemap.xml'),
  }
}
