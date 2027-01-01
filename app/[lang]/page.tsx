import type { Metadata } from 'next'
import Link from 'next/link'
import { LocalProductGrid, arrow } from '../components/LocalProducts'
import { NEW_TOOL_ICONS, NEW_TOOL_SLUGS, type ToolSlug } from '../i18n/chrome-strings'
import { getDictionary } from '../i18n/content'
import { localPath, openGraphBase } from '../i18n/locales'
import { localBuyproxyUrl } from '../i18n/products'
import { siteUrl } from '../lib/site'

type Props = { params: Promise<{ lang: string }> }

/** Same cards, order and icons as the English home page. */
const TOOLS: [ToolSlug, string][] = [
  ['proxy-tester', '⚡'], ['my-ip', '🌐'], ['dns-leak', '🔒'], ['ip-lookup', '🔍'],
  ['user-agent', '🖥'], ['port-scanner', '📡'], ['headers', '📋'], ['speed-test', '🚀'],
  ...NEW_TOOL_SLUGS.map((slug): [ToolSlug, string] => [slug, NEW_TOOL_ICONS[slug]]),
]

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params
  const { home } = getDictionary(lang)
  const url = siteUrl(localPath(lang, '/'))
  return {
    title: home.title,
    description: home.description,
    alternates: { canonical: url },
    openGraph: { ...openGraphBase(lang), type: 'website', url, title: home.title, description: home.description },
  }
}

export default async function LocalizedHome({ params }: Props) {
  const { lang } = await params
  const { home, products } = getDictionary(lang)
  return (
    <main className="flex-1 w-full max-w-5xl mx-auto px-4 md:px-6 py-10 md:py-16">
      <div className="mb-12">
        <p className="text-xs font-mono text-brand-ink mb-3 tracking-widest uppercase">{home.eyebrow}</p>
        <h1 className="text-3xl md:text-5xl font-semibold tracking-tight text-ink mb-3">{home.h1}</h1>
        <p className="text-ink-2 text-base md:text-lg max-w-xl">{home.intro}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {TOOLS.map(([slug, icon]) => {
          const tool = home.tools[slug]
          return (
            <Link
              key={slug}
              href={localPath(lang, `/tools/${slug}`)}
              className="group block p-5 rounded-2xl border border-line bg-surface hover:border-ink-4 hover:shadow-sm transition-all duration-200"
            >
              <div className="flex items-start justify-between mb-3">
                <span className="text-2xl">{icon}</span>
                <span className="tag text-[10px] font-mono px-1.5 py-0.5 rounded uppercase tracking-wider">{home.live}</span>
              </div>
              <h2 className="text-sm font-semibold text-ink mb-1.5 group-hover:text-brand-ink transition-colors">{tool.name}</h2>
              <p className="text-xs text-ink-3 leading-relaxed mb-3">{tool.description}</p>
              <div className="flex flex-wrap gap-1.5">
                {tool.keywords.map(k => (
                  <span key={k} className="text-[10px] font-mono text-ink-3 bg-subtle px-1.5 py-0.5 rounded">{k}</span>
                ))}
              </div>
            </Link>
          )
        })}
      </div>

      <section className="mt-16 p-6 md:p-8 rounded-2xl border border-line bg-muted">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-6">
          <div>
            <p className="text-lg font-semibold text-ink mb-1">{home.cta.title}</p>
            <p className="text-sm text-ink-2">{home.cta.detail}</p>
          </div>
          <div className="flex flex-wrap gap-2 flex-shrink-0">
            <a
              href={localBuyproxyUrl(lang, '/residential-proxies', 'home-cta')}
              target="_blank"
              rel="noopener"
              className="btn-primary inline-block px-5 py-2 rounded-lg text-sm font-semibold"
            >
              {home.cta.residential} {arrow(lang)}
            </a>
            <a
              href={localBuyproxyUrl(lang, '/pricing', 'home-cta')}
              target="_blank"
              rel="noopener"
              className="btn-secondary inline-block px-4 py-2 rounded-lg text-sm font-semibold"
            >
              {home.cta.pricing}
            </a>
          </div>
        </div>
        <LocalProductGrid lang={lang} t={products} placement="home-products" />
      </section>
    </main>
  )
}
