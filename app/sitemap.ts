import type { MetadataRoute } from 'next'
import { POSTS } from './(en)/blog/posts'
import { NEW_TOOL_SLUGS } from './i18n/chrome-strings'
import { getLocalPosts } from './i18n/content'
import { LOCALES, localPath } from './i18n/locales'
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
  ...NEW_TOOL_SLUGS.map(slug => `/tools/${slug}`),
]

/**
 * hreflang: every language version of a page, listed on each of them. It is declared here instead of in <head>, which
 * Google treats the same, so the English pages' HTML needs no change when languages are added.
 */
function alternates(path: string) {
  const languages: Record<string, string> = { 'x-default': siteUrl(path), en: siteUrl(path) }
  for (const l of LOCALES) languages[l.code] = siteUrl(localPath(l.code, path))
  return { languages }
}

export default function sitemap(): MetadataRoute.Sitemap {
  const latestPost = POSTS.reduce((a, p) => ((p.updated ?? p.date) > a ? (p.updated ?? p.date) : a), '')
  const english: (MetadataRoute.Sitemap[number] & { path: string })[] = [
    { path: '/', url: siteUrl('/'), changeFrequency: 'weekly', priority: 1 },
    ...TOOL_PATHS.map(path => ({ path, url: siteUrl(path), changeFrequency: 'monthly' as const, priority: 0.9 })),
    { path: '/blog', url: siteUrl('/blog'), lastModified: latestPost || undefined, changeFrequency: 'weekly', priority: 0.7 },
    ...POSTS.map(p => ({
      path: `/blog/${p.slug}`,
      url: siteUrl(`/blog/${p.slug}`),
      lastModified: p.updated ?? p.date,
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    })),
  ]
  const localized = LOCALES.flatMap(({ code }) => {
    const dates = new Map(getLocalPosts(code).map(p => [`/blog/${p.slug}`, p.date]))
    const latest = [...dates.values()].sort().at(-1)
    return english.map(({ path, ...entry }) => ({
      ...entry,
      url: siteUrl(localPath(code, path)),
      lastModified: path === '/blog' ? latest : dates.get(path),
      alternates: alternates(path),
    }))
  })
  return [...english.map(({ path, ...entry }) => ({ ...entry, alternates: alternates(path) })), ...localized]
}
