import type { Metadata } from 'next'
import Link from 'next/link'
import EarlyFetch from '../../../components/EarlyFetch'
import { LocalProductCta } from '../../../components/LocalProducts'
import DnsLeakTool from '../../../components/tools/DnsLeakTool'
import HeadersTool from '../../../components/tools/HeadersTool'
import IpLookupTool from '../../../components/tools/IpLookupTool'
import MyIpEarly from '../../../components/tools/MyIpEarly'
import MyIpTool from '../../../components/tools/MyIpTool'
import PortScannerTool from '../../../components/tools/PortScannerTool'
import ProxyTesterTool from '../../../components/tools/ProxyTesterTool'
import SpeedTestTool from '../../../components/tools/SpeedTestTool'
import UserAgentTool from '../../../components/tools/UserAgentTool'
import { TOOL_SLUGS, type ToolSlug } from '../../../i18n/chrome-strings'
import { getDictionary, type Dictionary } from '../../../i18n/content'
import { getLocale, localPath, openGraphBase } from '../../../i18n/locales'
import { siteUrl } from '../../../lib/site'
import Blocks, { Html } from './Blocks'

type Props = { params: Promise<{ lang: string; tool: ToolSlug }> }

export const dynamicParams = false

export function generateStaticParams() {
  return TOOL_SLUGS.map(tool => ({ tool }))
}

/** The product each tool's call to action shows; the port scanner's button goes to the pricing page. */
const CTA_PRODUCT: Record<ToolSlug, { key: string; path?: string }> = {
  'proxy-tester': { key: 'residential' },
  'my-ip': { key: 'residential' },
  'dns-leak': { key: 'residential' },
  'ip-lookup': { key: 'premium' },
  'user-agent': { key: 'residential' },
  'port-scanner': { key: 'residential', path: '/pricing' },
  'headers': { key: 'residential' },
  'speed-test': { key: 'isp' },
}

function Tool({ tool, lang, dict: { tools, errors } }: { tool: ToolSlug; lang: string; dict: Dictionary }) {
  switch (tool) {
    case 'proxy-tester': return <ProxyTesterTool t={tools.proxyTester} errors={errors} lang={lang} />
    case 'my-ip': return <><MyIpTool t={tools.myIp} lang={lang} /><MyIpEarly t={tools.myIp} /></>
    case 'dns-leak': return <><DnsLeakTool t={tools.dnsLeak} lang={lang} /><EarlyFetch url="/api/dns-check" /></>
    case 'ip-lookup': return <IpLookupTool t={tools.ipLookup} errors={errors} lang={lang} />
    case 'user-agent': return <><UserAgentTool t={tools.userAgent} /><EarlyFetch url="/api/user-agent" /></>
    case 'port-scanner': return <PortScannerTool t={tools.portScanner} errors={errors} />
    case 'headers': return <><HeadersTool t={tools.headers} /><EarlyFetch url="/api/proxy-judge" /></>
    case 'speed-test': return <SpeedTestTool t={tools.speedTest} />
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, tool } = await params
  const page = getDictionary(lang).toolPages[tool]
  const url = siteUrl(localPath(lang, `/tools/${tool}`))
  return {
    title: page.title,
    description: page.description,
    keywords: page.keywords,
    openGraph: { ...openGraphBase(lang), title: page.ogTitle, description: page.ogDescription, url, type: 'website' },
    alternates: { canonical: url },
  }
}

export default async function LocalizedToolPage({ params }: Props) {
  const { lang, tool } = await params
  const dict = getDictionary(lang)
  const page = dict.toolPages[tool]
  const product = CTA_PRODUCT[tool]
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    inLanguage: getLocale(lang)?.htmlLang ?? lang,
    mainEntity: page.faq.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 md:px-6 py-10 md:py-16">
        <div className="mb-8">
          <div className="flex items-center gap-2 text-xs text-ink-3 font-mono mb-4">
            <Link href={localPath(lang, '/')} className="hover:text-ink transition-colors">{dict.toolsCrumb}</Link>
            <span>/</span>
            <span className="text-ink-2">{page.crumb}</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-ink mb-2">{page.h1}</h1>
          <Html html={page.intro} className="text-ink-2 text-sm md:text-base max-w-2xl" />
        </div>

        <div className="bg-surface border border-line rounded-2xl p-4 md:p-6 mb-12">
          <Tool tool={tool} lang={lang} dict={dict} />
        </div>

        <LocalProductCta
          lang={lang}
          t={dict.products}
          title={page.cta.title}
          detail={page.cta.detail}
          label={page.cta.label}
          productKey={product.key}
          path={product.path}
          placement={`${tool}-cta`}
        />

        <div className="max-w-none">
          <Blocks blocks={page.blocks} />

          <h2 className="text-xl font-bold text-ink mb-6 mt-8">{dict.faqHeading}</h2>
          <div className="space-y-4">
            {page.faq.map(({ q, a }) => (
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
