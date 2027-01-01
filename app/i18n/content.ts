import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { POSTS, type BlogPost } from '../(en)/blog/posts'
import MORE_EN_JSON from '../../content/en/tools-more.json'
import type { ChromeStrings, NewToolSlug, OldToolSlug, ToolSlug } from './chrome-strings'
import { CHROME, TOOL_SLUGS } from './chrome-strings'
import { localPath } from './locales'
import { buyproxyPath, type ProductStrings } from './products'
import * as TOOLS from './tool-strings'

/**
 * Loads the localized text in content/<lang>/: ui.json (interface, home, tool pages, product text) and one HTML file
 * per blog post. Server-only, and read while the pages are built: every localized page is prerendered.
 */

type Color = 'ok' | 'brand-ink' | 'warn' | 'bad' | 'purple'

/** The sections of a tool page between its call to action and its FAQ. `html` fields may hold <strong>, <code> and links. */
export type Block =
  | { type: 'h2'; text: string }
  | { type: 'p'; html: string }
  | { type: 'steps'; items: { title: string; desc: string }[] }
  | { type: 'levels'; items: { title: string; desc: string; color: Color }[] }
  | { type: 'formats'; lines: string[] }
  | { type: 'cards'; items: { icon?: string; title: string; desc: string }[] }
  | { type: 'tips'; items: string[] }
  | { type: 'leaks'; items: { title: string; color: Color; points: string[] }[] }
  | { type: 'samples'; items: { label: string; code: string }[] }
  | { type: 'ports'; items: { port: string; name: string; desc: string }[] }
  | { type: 'risks'; items: { header: string; risk: string; level: 'critical' | 'high' | 'medium'; desc: string }[] }
  | { type: 'speeds'; download: string; ping: string; items: { type: string; dl: string; ping: string; use: string; color: Color }[] }
  | { type: 'h3'; text: string }
  /** Each item may hold HTML, like a `p` block. */
  | { type: 'list'; items: string[] }
  /** Cells may hold HTML. */
  | { type: 'table'; head: string[]; rows: string[][] }
  /** A multi-line sample, shown exactly as written. */
  | { type: 'code'; label?: string; code: string }

export interface ToolPage {
  title: string
  description: string
  keywords: string[]
  ogTitle: string
  ogDescription: string
  crumb: string
  h1: string
  /** May hold <code>. */
  intro: string
  cta: { title: string; detail: string; label: string }
  blocks: Block[]
  faq: { q: string; a: string }[]
}

/** Sections and questions added to a tool page after its own, from content/<lang>/tools-more.json. */
export interface ToolExtra {
  blocks: Block[]
  faq: { q: string; a: string }[]
}

/** content/<lang>/tools-more.json: the tools added in January 2027, and more text for the older tool pages. */
export interface MoreContent {
  toolLinks: Record<NewToolSlug, string>
  home: Record<NewToolSlug, { name: string; description: string; keywords: string[] }>
  toolPages: Record<NewToolSlug, ToolPage>
  extra: Record<OldToolSlug, ToolExtra>
  tools?: NewToolStrings
}

export interface NewToolStrings {
  socks5: TOOLS.Socks5Strings
  blacklist: TOOLS.BlacklistStrings
  fingerprint: TOOLS.FingerprintStrings
  bandwidth: TOOLS.BandwidthStrings
  dnsLookup: TOOLS.DnsLookupStrings
  formatConverter: TOOLS.FormatConverterStrings
  subnet: TOOLS.SubnetStrings
}

/** The English text of the new tool pages and of the extra sections, which the English pages render directly. */
export const MORE_EN = MORE_EN_JSON as unknown as MoreContent

export const NEW_TOOL_STRINGS_EN: NewToolStrings = {
  socks5: TOOLS.SOCKS5, blacklist: TOOLS.BLACKLIST, fingerprint: TOOLS.FINGERPRINT, bandwidth: TOOLS.BANDWIDTH,
  dnsLookup: TOOLS.DNS_LOOKUP, formatConverter: TOOLS.FORMAT_CONVERTER, subnet: TOOLS.SUBNET,
}

export interface Dictionary {
  siteDescription: string
  chrome: ChromeStrings
  products: ProductStrings
  home: {
    title: string
    description: string
    eyebrow: string
    h1: string
    intro: string
    live: string
    tools: Record<ToolSlug, { name: string; description: string; keywords: string[] }>
    cta: { title: string; detail: string; residential: string; pricing: string }
  }
  toolPages: Record<ToolSlug, ToolPage>
  toolPagesExtra: Record<OldToolSlug, ToolExtra>
  toolsCrumb: string
  faqHeading: string
  tools: {
    proxyTester: TOOLS.ProxyTesterStrings
    myIp: TOOLS.MyIpStrings
    dnsLeak: TOOLS.DnsLeakStrings
    ipLookup: TOOLS.IpLookupStrings
    headers: TOOLS.HeadersStrings
    userAgent: TOOLS.UserAgentStrings
    portScanner: TOOLS.PortScannerStrings
    speedTest: TOOLS.SpeedTestStrings
  } & NewToolStrings
  errors: TOOLS.ErrorStrings
  blog: {
    title: string
    description: string
    keywords: string[]
    eyebrow: string
    h1: string
    intro: string
    crumb: string
    /** "{n} min read" */
    readTime: string
    testCta: { title: string; detail: string; button: string }
    postCta: { title: string; detail: string; button: string }
    productCta: { title: string; detail: string; label: string }
    related: string
  }
}

const CONTENT = path.join(process.cwd(), 'content')

/** Fails the build when a translation lacks a text, instead of publishing a page with a hole in it. */
function assertSameKeys(expected: unknown, actual: unknown, where: string): void {
  // Each language picks its own search keywords, as many as fit.
  if (where.endsWith('.keywords')) {
    if (!Array.isArray(actual) || !actual.length) throw new Error(`Missing text: ${where}`)
    return
  }
  if (typeof expected === 'string') {
    // An empty English text (a table's blank corner cell) stays empty.
    if (!expected) return
    if (typeof actual !== 'string' || !actual.trim()) throw new Error(`Missing text: ${where}`)
    return
  }
  for (const key of Object.keys(expected as object)) {
    assertSameKeys((expected as Record<string, unknown>)[key], (actual as Record<string, unknown> | undefined)?.[key], `${where}.${key}`)
  }
}

const dictionaries = new Map<string, Dictionary>()

export function getDictionary(lang: string): Dictionary {
  const cached = dictionaries.get(lang)
  if (cached) return cached
  const dict = JSON.parse(readFileSync(path.join(CONTENT, lang, 'ui.json'), 'utf8')) as Dictionary
  const more = JSON.parse(readFileSync(path.join(CONTENT, lang, 'tools-more.json'), 'utf8')) as MoreContent
  assertSameKeys({ ...MORE_EN, tools: NEW_TOOL_STRINGS_EN }, more, `${lang}: tools-more`)
  Object.assign(dict.chrome.toolLinks, more.toolLinks)
  Object.assign(dict.home.tools, more.home)
  Object.assign(dict.toolPages, more.toolPages)
  Object.assign(dict.tools, more.tools)
  dict.toolPagesExtra = more.extra
  assertSameKeys(CHROME, dict.chrome, `${lang}: chrome`)
  const tools = {
    proxyTester: TOOLS.PROXY_TESTER, myIp: TOOLS.MY_IP, dnsLeak: TOOLS.DNS_LEAK, ipLookup: TOOLS.IP_LOOKUP,
    headers: TOOLS.HEADERS, userAgent: TOOLS.USER_AGENT, portScanner: TOOLS.PORT_SCANNER, speedTest: TOOLS.SPEED_TEST,
    ...NEW_TOOL_STRINGS_EN,
  }
  assertSameKeys(tools, dict.tools, `${lang}: tools`)
  for (const slug of TOOL_SLUGS) {
    if (!dict.toolPages[slug]?.faq?.length || !dict.home.tools[slug]) throw new Error(`Missing tool page: ${lang} ${slug}`)
    localizeBlocks(dict.toolPages[slug].blocks, lang)
  }
  for (const extra of Object.values(dict.toolPagesExtra)) localizeBlocks(extra.blocks, lang)
  dictionaries.set(lang, dict)
  return dict
}

export interface LocalPost {
  slug: string
  title: string
  description: string
  tags: string[]
  /** When this language's version was published. */
  date: string
  minutes: number
  content: string
}

/** Points the links inside a tool page's sections at this language's pages. */
export function localizeBlocks(blocks: Block[], lang: string): void {
  for (const block of blocks) {
    if (block.type === 'p') block.html = localizeLinks(block.html, lang)
    else if (block.type === 'list') block.items = block.items.map(item => localizeLinks(item, lang))
    else if (block.type === 'table') block.rows = block.rows.map(row => row.map(cell => localizeLinks(cell, lang)))
  }
}

/** Points the article's links at this language: its own pages, and buyproxy.org's page in the language if it has one. */
function localizeLinks(html: string, lang: string): string {
  return html
    .replace(/href="(\/(?:tools|blog)(?:\/[^"]*)?|\/)"/g, (_, p: string) => `href="${localPath(lang, p)}"`)
    .replace(/href="https:\/\/www\.buyproxy\.org(\/[^"?]*)(\?[^"]*)?"/g, (_, p: string, query = '') =>
      `href="https://www.buyproxy.org${buyproxyPath(lang, p)}${query.replace(/(utm_content=[^&"]+)/, `$1-${lang}`)}"`)
}

/** A post file is a comment with `title:`, `description:`, `tags:` and `date:` lines, then the article's HTML. */
function readPost(lang: string, post: BlogPost): LocalPost {
  const file = path.join(CONTENT, lang, 'blog', `${post.slug}.html`)
  if (!existsSync(file)) throw new Error(`Missing post: ${lang} ${post.slug}`)
  const match = readFileSync(file, 'utf8').match(/^<!--\n([\s\S]*?)\n-->\n([\s\S]*)$/)
  if (!match) throw new Error(`No header comment in ${file}`)
  const meta = Object.fromEntries(match[1].split('\n').map(line => {
    const i = line.indexOf(':')
    return [line.slice(0, i).trim(), line.slice(i + 1).trim()]
  }))
  for (const key of ['title', 'description', 'tags', 'date']) {
    if (!meta[key]) throw new Error(`No ${key} in ${file}`)
  }
  return {
    slug: post.slug,
    title: meta.title,
    description: meta.description,
    tags: meta.tags.split(',').map(t => t.trim()).filter(Boolean),
    date: meta.date,
    minutes: parseInt(post.readTime),
    content: localizeLinks(match[2], lang),
  }
}

const posts = new Map<string, LocalPost[]>()

/** A language's posts, in the order of the English blog. */
export function getLocalPosts(lang: string): LocalPost[] {
  let list = posts.get(lang)
  if (!list) posts.set(lang, (list = POSTS.map(p => readPost(lang, p))))
  return list
}

/** Posts to suggest after one, by the subjects (English tags) the originals share, newest first. */
export function relatedLocalPosts(lang: string, slug: string, count = 6): LocalPost[] {
  const tags = POSTS.find(p => p.slug === slug)?.tags ?? []
  const order = POSTS.filter(p => p.slug !== slug)
    .map(p => ({ p, shared: p.tags.filter(t => tags.includes(t)).length }))
    .sort((a, b) => b.shared - a.shared || b.p.date.localeCompare(a.p.date))
    .slice(0, count)
  const all = getLocalPosts(lang)
  return order.map(({ p }) => all.find(x => x.slug === p.slug)!)
}
