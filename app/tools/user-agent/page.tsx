import type { Metadata } from 'next'
import UserAgentTool from './UserAgentTool'

export const metadata: Metadata = {
  title: 'User Agent Checker — See Your Browser Fingerprint',
  description:
    'Inspect your browser user agent string. See how websites identify your browser, operating system, and device type. Detect bots and parse any custom user agent string.',
  keywords: [
    'user agent checker', 'user agent string', 'browser user agent', 'what is my user agent',
    'user agent parser', 'browser fingerprint', 'check user agent', 'user agent detector',
  ],
  openGraph: {
    title: 'User Agent Checker — v-proxies Tools',
    description: 'See your browser user agent and how websites identify your browser, OS, and device.',
    url: 'https://tools.vproxies.app/tools/user-agent',
    type: 'website',
  },
  alternates: { canonical: 'https://tools.vproxies.app/tools/user-agent' },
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

const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQ.map(({ q, a }) => ({
    '@type': 'Question',
    name: q,
    acceptedAnswer: { '@type': 'Answer', text: a },
  })),
}

export default function UserAgentPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 md:px-6 py-10 md:py-16">
        <div className="mb-8">
          <div className="flex items-center gap-2 text-xs text-[#6b7280] font-mono mb-4">
            <a href="/" className="hover:text-white transition-colors">Tools</a>
            <span>/</span>
            <span className="text-[#9ca3af]">User Agent Checker</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">User Agent Checker</h1>
          <p className="text-[#9ca3af] text-sm md:text-base max-w-2xl">
            Inspect your browser&apos;s user agent string and see how websites identify your browser, operating system, and device. Parse any custom UA string.
          </p>
        </div>

        <div className="bg-[#0f0f0f] border border-[#1a1a1a] rounded-2xl p-4 md:p-6 mb-12">
          <UserAgentTool />
        </div>

        <div className="mb-12 p-5 rounded-xl border border-[#22c55e30] bg-[#22c55e08] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-white mb-0.5">Rotate IPs and user agents at scale</p>
            <p className="text-xs text-[#9ca3af]">Residential proxies + automatic IP rotation · Undetectable to fingerprinting</p>
          </div>
          <a
            href="https://v-proxies.com/residential"
            target="_blank"
            rel="noopener noreferrer"
            className="flex-shrink-0 px-4 py-2 rounded-lg text-sm font-semibold"
            style={{ background: '#22c55e', color: '#000' }}
          >
            Get Residential →
          </a>
        </div>

        <div className="prose prose-invert max-w-none">
          <h2 className="text-xl font-bold text-white mb-4">Why Does the User Agent Matter?</h2>
          <p className="text-[#9ca3af] text-sm leading-relaxed mb-6">
            The <strong className="text-white">User-Agent header</strong> is sent automatically by your browser with every HTTP request. Websites use it for content negotiation (serving mobile vs desktop layouts), analytics, bot detection, and browser-specific feature flags. Anti-bot systems cross-reference the UA string against other signals like TLS fingerprints, canvas hashes, and WebGL fingerprints to detect spoofing.
          </p>

          <h2 className="text-xl font-bold text-white mb-4 mt-8">Common User Agent Formats</h2>
          <div className="bg-[#0a0a0a] border border-[#1a1a1a] rounded-xl p-4 mb-6 font-mono text-xs space-y-3">
            {[
              { label: 'Chrome on Windows', ua: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36' },
              { label: 'Firefox on Linux', ua: 'Mozilla/5.0 (X11; Linux x86_64; rv:124.0) Gecko/20100101 Firefox/124.0' },
              { label: 'Safari on iPhone', ua: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1' },
              { label: 'Googlebot', ua: 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)' },
              { label: 'Python Requests', ua: 'python-requests/2.31.0' },
            ].map(({ label, ua }) => (
              <div key={label}>
                <p className="text-[#6b7280] mb-1">{label}</p>
                <p className="text-[#22c55e] break-all leading-relaxed">{ua}</p>
              </div>
            ))}
          </div>

          <h2 className="text-xl font-bold text-white mb-6 mt-8">Frequently Asked Questions</h2>
          <div className="space-y-4">
            {FAQ.map(({ q, a }) => (
              <details key={q} className="group border border-[#1a1a1a] rounded-xl overflow-hidden">
                <summary className="flex items-center justify-between px-4 py-3 cursor-pointer text-sm font-medium text-white hover:bg-[#0f0f0f] transition-colors list-none">
                  {q}
                  <span className="text-[#6b7280] group-open:rotate-180 transition-transform text-lg leading-none ml-2">›</span>
                </summary>
                <div className="px-4 pb-4 pt-0 text-sm text-[#9ca3af] leading-relaxed border-t border-[#1a1a1a]">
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
