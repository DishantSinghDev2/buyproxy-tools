import type { Metadata } from 'next'
import Blocks from '../../../components/Blocks'
import ToolSchema from '../../../components/ToolSchema'
import { MORE_EN } from '../../../i18n/content'
import Link from 'next/link'
import ProductCta from '../../../components/ProductCta'
import { siteUrl } from '../../../lib/site'
import { UserAgentLive } from '../../../components/tools/LiveTools'

export const metadata: Metadata = {
  title: 'What Is My User Agent? — User Agent Checker & Parser',
  description:
    'Inspect your browser user agent string. See how websites identify your browser, operating system, and device type. Detect bots and parse any custom user agent string.',
  keywords: [
    'user agent checker', 'user agent string', 'browser user agent', 'what is my user agent',
    'user agent parser', 'my user agent', 'check user agent', 'user agent detector',
  ],
  openGraph: {
    title: 'User Agent Checker — BuyProxy Tools',
    description: 'See your browser user agent and how websites identify your browser, OS, and device.',
    url: siteUrl('/tools/user-agent'),
    type: 'website',
  },
  alternates: { canonical: siteUrl('/tools/user-agent') },
}

const FAQ = [
  {
    q: 'What is a user agent string?',
    a: 'A user agent (UA) string is a text identifier your browser sends with every HTTP request. It tells servers what browser, rendering engine, operating system, and device type you\'re using — so they can serve appropriate content.',
  },
  {
    q: 'Can I change my user agent?',
    a: 'Yes. Browsers offer developer tools to override the UA string. Extensions like "User-Agent Switcher" automate this. Scraping frameworks let you set custom UA strings per request.',
  },
  {
    q: 'What is a bot user agent?',
    a: 'Bots (crawlers, scrapers, monitoring tools) use UA strings that identify them — like "Googlebot", "curl/7.x", or "python-requests/2.x". Websites use these to serve crawl-friendly responses or block unwanted automation.',
  },
  {
    q: 'Does using a proxy change my user agent?',
    a: 'No — proxies forward your HTTP traffic but do not modify the User-Agent header. Your browser\'s UA string is sent as-is through the proxy. You need a separate tool or extension to change it.',
  },
  {
    q: 'What are sec-ch-ua headers?',
    a: 'These are Client Hints — a modern alternative to parsing UA strings. They\'re sent by Chromium-based browsers and tell servers the browser brand, version, and whether the device is mobile. They\'re more reliable than parsing the full UA string.',
  },
]

/** The page's own questions, then the ones added with the longer guide (content/en/tools-more.json). */
const ALL_FAQ = [...FAQ, ...MORE_EN.extra['user-agent'].faq]

const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: ALL_FAQ.map(({ q, a }) => ({
    '@type': 'Question',
    name: q,
    acceptedAnswer: { '@type': 'Answer', text: a },
  })),
}

export default function UserAgentPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <ToolSchema
        name={"User Agent Checker"}
        crumb={"User Agent Checker"}
        description={String(metadata.description)}
        url={siteUrl('/tools/user-agent')}
        homeUrl={siteUrl('/')}
        homeName="Tools"
      />
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 md:px-6 py-10 md:py-16">
        <div className="mb-8">
          <div className="flex items-center gap-2 text-xs text-ink-3 font-mono mb-4">
            <Link href="/" className="hover:text-ink transition-colors">Tools</Link>
            <span>/</span>
            <span className="text-ink-2">User Agent Checker</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-ink mb-2">What Is My User Agent?</h1>
          <p className="text-ink-2 text-sm md:text-base max-w-2xl">
            Inspect your browser&apos;s user agent string and see how websites identify your browser, operating system, and device. Parse any custom UA string.
          </p>
        </div>

        <div className="bg-surface border border-line rounded-2xl p-4 md:p-6 mb-12">
          <UserAgentLive />
        </div>

        <ProductCta

          title="Rotate IPs and user agents at scale"

          detail="Residential proxies with a new IP per request · sticky sessions when you need one · 195+ countries"

          productKey="residential"

          placement="user-agent-cta"

          label="Get Residential"

        />

        <div className="max-w-none">
          <h2 className="text-xl font-bold text-ink mb-4">Why Does the User Agent Matter?</h2>
          <p className="text-ink-2 text-sm leading-relaxed mb-6">
            The <strong className="text-ink">User-Agent header</strong> is sent automatically by your browser with every HTTP request. Websites use it for content negotiation (serving mobile vs desktop layouts), analytics, bot detection, and browser-specific feature flags. Anti-bot systems cross-reference the UA string against other signals like TLS fingerprints, canvas hashes, and WebGL fingerprints to detect spoofing.
          </p>

          <h2 className="text-xl font-bold text-ink mb-4 mt-8">Common User Agent Formats</h2>
          <div className="bg-muted border border-line rounded-xl p-4 mb-6 font-mono text-xs space-y-3">
            {[
              { label: 'Chrome on Windows', ua: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36' },
              { label: 'Firefox on Linux', ua: 'Mozilla/5.0 (X11; Linux x86_64; rv:124.0) Gecko/20100101 Firefox/124.0' },
              { label: 'Safari on iPhone', ua: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1' },
              { label: 'Googlebot', ua: 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)' },
              { label: 'Python Requests', ua: 'python-requests/2.31.0' },
            ].map(({ label, ua }) => (
              <div key={label}>
                <p className="text-ink-3 mb-1">{label}</p>
                <p className="text-brand-ink break-all leading-relaxed">{ua}</p>
              </div>
            ))}
          </div>

          <Blocks blocks={MORE_EN.extra['user-agent'].blocks} />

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
