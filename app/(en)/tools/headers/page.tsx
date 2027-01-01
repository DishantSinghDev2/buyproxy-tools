import type { Metadata } from 'next'
import Blocks from '../../../components/Blocks'
import ToolSchema from '../../../components/ToolSchema'
import { MORE_EN } from '../../../i18n/content'
import Link from 'next/link'
import EarlyFetch from '../../../components/EarlyFetch'
import ProductCta from '../../../components/ProductCta'
import { siteUrl } from '../../../lib/site'
import HeadersTool from '../../../components/tools/HeadersTool'
import { chipStyle } from '../../../lib/tint'

export const metadata: Metadata = {
  title: 'HTTP Headers Inspector — See What Your Proxy Sends',
  description:
    'Inspect every HTTP request header your browser or proxy sends to destination servers. Detect proxy-revealing headers like X-Forwarded-For, Via, and X-Real-IP.',
  keywords: [
    'http headers checker', 'request headers inspector', 'proxy headers', 'x-forwarded-for checker',
    'http header analyzer', 'proxy anonymity headers', 'browser headers', 'what headers does my proxy send',
  ],
  openGraph: {
    title: 'HTTP Headers Inspector — BuyProxy Tools',
    description: 'See every HTTP header your proxy or browser sends. Detect headers that reveal proxy usage.',
    url: siteUrl('/tools/headers'),
    type: 'website',
  },
  alternates: { canonical: siteUrl('/tools/headers') },
}

const FAQ = [
  {
    q: 'What is the X-Forwarded-For header?',
    a: 'X-Forwarded-For (XFF) is an HTTP header added by proxies to identify the original client IP. If your proxy sends this header with your real IP, the destination server can see your actual address — defeating the purpose of the proxy.',
  },
  {
    q: 'What is the Via header?',
    a: 'The Via header identifies intermediate proxies that forwarded the request. If present, it tells the server that a proxy is in use, even if your real IP is hidden. Elite (high-anonymity) proxies strip this header.',
  },
  {
    q: 'Which headers reveal proxy usage?',
    a: 'X-Forwarded-For, X-Real-IP, Via, Forwarded, Proxy-Connection, X-Proxy-Id, and X-Bluecoat-Via are the most common proxy-revealing headers. Elite proxies remove all of these.',
  },
  {
    q: 'What is an elite proxy?',
    a: 'An elite (high-anonymity) proxy forwards your request without adding any proxy-related headers. The destination server cannot tell a proxy is in use — it sees a normal direct connection.',
  },
  {
    q: 'Does a VPN send proxy headers?',
    a: 'Generally no. A VPN operates at the network layer (not HTTP), so it doesn\'t add HTTP headers. However, some corporate VPNs with HTTP inspection may add headers. Typical consumer VPNs do not.',
  },
]

/** The page's own questions, then the ones added with the longer guide (content/en/tools-more.json). */
const ALL_FAQ = [...FAQ, ...MORE_EN.extra['headers'].faq]

const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: ALL_FAQ.map(({ q, a }) => ({
    '@type': 'Question',
    name: q,
    acceptedAnswer: { '@type': 'Answer', text: a },
  })),
}

export default function HeadersPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <ToolSchema
        name={"HTTP Headers Inspector"}
        crumb={"HTTP Headers Inspector"}
        description={String(metadata.description)}
        url={siteUrl('/tools/headers')}
        homeUrl={siteUrl('/')}
        homeName="Tools"
      />
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 md:px-6 py-10 md:py-16">
        <div className="mb-8">
          <div className="flex items-center gap-2 text-xs text-ink-3 font-mono mb-4">
            <Link href="/" className="hover:text-ink transition-colors">Tools</Link>
            <span>/</span>
            <span className="text-ink-2">HTTP Headers Inspector</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-ink mb-2">HTTP Headers Inspector</h1>
          <p className="text-ink-2 text-sm md:text-base max-w-2xl">
            See every HTTP header your browser or proxy sends to destination servers. Highlights proxy-revealing headers like <code className="text-brand-ink">X-Forwarded-For</code> and <code className="text-brand-ink">Via</code>.
          </p>
        </div>

        <div className="bg-surface border border-line rounded-2xl p-4 md:p-6 mb-12">
          <HeadersTool />
          <EarlyFetch url="/api/proxy-judge" />
        </div>

        <ProductCta

          title="Use proxies that send zero proxy headers"

          detail="Residential IPs from real home connections · HTTP, HTTPS & SOCKS5 · check any line with this inspector"

          productKey="residential"

          placement="headers-cta"

          label="Get Residential"

        />

        <div className="max-w-none">
          <h2 className="text-xl font-bold text-ink mb-4">What Are HTTP Request Headers?</h2>
          <p className="text-ink-2 text-sm leading-relaxed mb-6">
            Every HTTP request your browser sends includes a set of <strong className="text-ink">headers</strong> — key-value pairs that provide metadata about the request. They tell the server what content types you accept, what language you prefer, whether the connection can be kept alive, and which browser you&apos;re using. When you use a proxy, the proxy may add additional headers that reveal the proxy&apos;s presence.
          </p>

          <h2 className="text-xl font-bold text-ink mb-4 mt-8">Proxy Headers That Reveal Anonymity Leaks</h2>
          <div className="space-y-3 mb-6">
            {[
              { header: 'X-Forwarded-For', risk: 'Critical', desc: 'Contains the original client IP. If set to your real IP by the proxy, the server sees it.' },
              { header: 'Via', risk: 'High', desc: 'Identifies intermediate proxy servers that forwarded the request.' },
              { header: 'Forwarded', risk: 'High', desc: 'RFC 7239 standard header — carries original client IP, host, and protocol info.' },
              { header: 'X-Real-IP', risk: 'High', desc: 'Often added by reverse proxies (nginx) to pass the client\'s real IP to the backend.' },
              { header: 'Proxy-Connection', risk: 'Medium', desc: 'Non-standard header that signals proxy usage. Elite proxies strip this.' },
            ].map(({ header, risk, desc }) => {
              const color = risk === 'Critical' ? 'var(--bad)' : risk === 'High' ? 'var(--warn)' : 'var(--brand-ink)'
              return (
                <div key={header} className="flex gap-4 p-4 rounded-xl border border-line bg-muted">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono text-sm text-ink">{header}</span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded font-mono"
                        style={chipStyle(color)}>
                        {risk}
                      </span>
                    </div>
                    <p className="text-xs text-ink-2">{desc}</p>
                  </div>
                </div>
              )
            })}
          </div>

          <Blocks blocks={MORE_EN.extra['headers'].blocks} />

          <h2 className="text-xl font-bold text-ink mb-6 mt-8">Frequently Asked Questions</h2>
          <div className="space-y-4">
            {ALL_FAQ.map(({ q, a }) => (
              <details key={q} className="group border border-line rounded-xl overflow-hidden">
                <summary className="flex items-center justify-between px-4 py-3 cursor-pointer text-sm font-medium text-ink hover:bg-muted transition-colors list-none">
                  {q}
                  <span className="text-ink-3 group-open:rotate-180 transition-transform text-lg leading-none ml-2">›</span>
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
