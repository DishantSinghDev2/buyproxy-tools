import type { MetadataRoute } from 'next'
import { POSTS } from './blog/posts'
import { siteUrl } from './lib/site'

const TOOL_PATHS = [
  '/tools/proxy-tester',
  '/tools/my-ip',
  '/tools/dns-leak',
  '/tools/ip-lookup',
  '/tools/user-agent',
  '/tools/port-scanner',
  '/tools/headers',
  '/tools/speed-test',
]

export default function sitemap(): MetadataRoute.Sitemap {
  const latestPost = POSTS.reduce((a, p) => ((p.updated ?? p.date) > a ? (p.updated ?? p.date) : a), '')
  return [
    { url: siteUrl('/'), changeFrequency: 'weekly', priority: 1 },
    ...TOOL_PATHS.map(path => ({ url: siteUrl(path), changeFrequency: 'monthly' as const, priority: 0.9 })),
    { url: siteUrl('/blog'), lastModified: latestPost || undefined, changeFrequency: 'weekly', priority: 0.7 },
    ...POSTS.map(p => ({
      url: siteUrl(`/blog/${p.slug}`),
      lastModified: p.updated ?? p.date,
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    })),
  ]
}
