import Link from 'next/link'
import type { ReactNode } from 'react'
import type { ToolExtra, ToolPage } from '../i18n/content'
import Blocks, { Html } from './Blocks'
import ToolSchema from './ToolSchema'

/**
 * A tool page built from content files: breadcrumb, heading, the tool, the BuyProxy call to action, the sections and
 * the FAQ, with its structured data. Used by every translated tool page and by the English pages of the tools added in
 * January 2027 (the older English tool pages are hand-written).
 */
export default function ToolPageView({ page, extra, url, homeHref, homeUrl, homeName, faqHeading, htmlLang, tool, cta }: {
  page: ToolPage
  /** More sections and questions, shown after the page's own. */
  extra?: ToolExtra
  url: string
  homeHref: string
  homeUrl: string
  homeName: string
  faqHeading: string
  /** Set on translated pages; the English pages leave it out. */
  htmlLang?: string
  tool: ReactNode
  cta: ReactNode
}) {
  const faq = extra ? [...page.faq, ...extra.faq] : page.faq
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    ...(htmlLang && { inLanguage: htmlLang }),
    mainEntity: faq.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <ToolSchema name={page.h1} crumb={page.crumb} description={page.description} url={url} homeUrl={homeUrl} homeName={homeName} lang={htmlLang} />
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 md:px-6 py-10 md:py-16">
        <div className="mb-8">
          <div className="flex items-center gap-2 text-xs text-ink-3 font-mono mb-4">
            <Link href={homeHref} className="hover:text-ink transition-colors">{homeName}</Link>
            <span>/</span>
            <span className="text-ink-2">{page.crumb}</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-ink mb-2">{page.h1}</h1>
          <Html html={page.intro} className="text-ink-2 text-sm md:text-base max-w-2xl" />
        </div>

        <div className="bg-surface border border-line rounded-2xl p-4 md:p-6 mb-12">
          {tool}
        </div>

        {cta}

        <div className="max-w-none">
          <Blocks blocks={page.blocks} />
          {extra && <Blocks blocks={extra.blocks} />}

          <h2 className="text-xl font-bold text-ink mb-6 mt-8">{faqHeading}</h2>
          <div className="space-y-4">
            {faq.map(({ q, a }) => (
              <details key={q} className="group border border-line rounded-xl overflow-hidden">
                <summary className="flex items-center justify-between px-4 py-3 cursor-pointer text-sm font-medium text-ink hover:bg-muted transition-colors list-none">
                  {q}
                  <span className="text-ink-3 group-open:rotate-180 transition-transform text-lg leading-none ms-2">›</span>
                </summary>
                <div className="px-4 pb-4 pt-0 text-sm text-ink-2 leading-relaxed border-t border-line">
                  <div className="pt-3">{a}</div>
                </div>
              </details>
            ))}
          </div>
        </div>
      </main>
    </>
  )
}
