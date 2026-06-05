import type { Metadata } from 'next'
import HeadersTool from './HeadersTool'

export const metadata: Metadata = {
  title: 'HTTP Headers Inspector — See What Your Proxy Sends',
  description:
    'Inspect every HTTP request header your browser or proxy sends to destination servers. Detect proxy-revealing headers like X-Forwarded-For, Via, and X-Real-IP.',
  keywords: [
    'http headers checker', 'request headers inspector', 'proxy headers', 'x-forwarded-for checker',
    'http header analyzer', 'proxy anonymity headers', 'browser headers', 'what headers does my proxy send',
  ],
  openGraph: {
    title: 'HTTP Headers Inspector — v-proxies Tools',
    description: 'See every HTTP header your proxy or browser sends. Detect headers that reveal proxy usage.',
    url: 'https://tools.vproxies.app/tools/headers',
    type: 'website',
  },
  alternates: { canonical: 'https://tools.vproxies.app/tools/headers' },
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

const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQ.map(({ q, a }) => ({
    '@type': 'Question',
    name: q,
    acceptedAnswer: { '@type': 'Answer', text: a },
  })),
}

export default function HeadersPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 md:px-6 py-10 md:py-16">
        <div className="mb-8">
          <div className="flex items-center gap-2 text-xs text-[#6b7280] font-mono mb-4">
            <a href="/" className="hover:text-white transition-colors">Tools</a>
            <span>/</span>
            <span className="text-[#9ca3af]">HTTP Headers Inspector</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">HTTP Headers Inspector</h1>
          <p className="text-[#9ca3af] text-sm md:text-base max-w-2xl">
            See every HTTP header your browser or proxy sends to destination servers. Highlights proxy-revealing headers like <code className="text-[#22c55e]">X-Forwarded-For</code> and <code className="text-[#22c55e]">Via</code>.
          </p>
        </div>

        <div className="bg-[#0f0f0f] border border-[#1a1a1a] rounded-2xl p-4 md:p-6 mb-12">
          <HeadersTool />
        </div>

        <div className="mb-12 p-5 rounded-xl border border-[#22c55e30] bg-[#22c55e08] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-white mb-0.5">Use proxies that send zero proxy headers</p>
            <p className="text-xs text-[#9ca3af]">Elite residential proxies · No X-Forwarded-For · No Via · Fully anonymous</p>
          </div>
          <a
            href="https://v-proxies.com/residential"
            target="_blank"
            rel="noopener noreferrer"
            className="flex-shrink-0 px-4 py-2 rounded-lg text-sm font-semibold"
            style={{ background: '#22c55e', color: '#000' }}
          >
            Get Elite Proxies →
          </a>
        </div>

        <div className="prose prose-invert max-w-none">
          <h2 className="text-xl font-bold text-white mb-4">What Are HTTP Request Headers?</h2>
          <p className="text-[#9ca3af] text-sm leading-relaxed mb-6">
            Every HTTP request your browser sends includes a set of <strong className="text-white">headers</strong> — key-value pairs that provide metadata about the request. They tell the server what content types you accept, what language you prefer, whether the connection can be kept alive, and which browser you&apos;re using. When you use a proxy, the proxy may add additional headers that reveal the proxy&apos;s presence.
          </p>

          <h2 className="text-xl font-bold text-white mb-4 mt-8">Proxy Headers That Reveal Anonymity Leaks</h2>
          <div className="space-y-3 mb-6">
            {[
              { header: 'X-Forwarded-For', risk: 'Critical', desc: 'Contains the original client IP. If set to your real IP by the proxy, the server sees it.' },
              { header: 'Via', risk: 'High', desc: 'Identifies intermediate proxy servers that forwarded the request.' },
              { header: 'Forwarded', risk: 'High', desc: 'RFC 7239 standard header — carries original client IP, host, and protocol info.' },
              { header: 'X-Real-IP', risk: 'High', desc: 'Often added by reverse proxies (nginx) to pass the client\'s real IP to the backend.' },
              { header: 'Proxy-Connection', risk: 'Medium', desc: 'Non-standard header that signals proxy usage. Elite proxies strip this.' },
            ].map(({ header, risk, desc }) => {
              const color = risk === 'Critical' ? '#ef4444' : risk === 'High' ? '#f59e0b' : '#3b82f6'
              return (
                <div key={header} className="flex gap-4 p-4 rounded-xl border border-[#1a1a1a] bg-[#0a0a0a]">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono text-sm text-white">{header}</span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded font-mono"
                        style={{ color, background: `${color}18`, border: `1px solid ${color}30` }}>
                        {risk}
                      </span>
                    </div>
                    <p className="text-xs text-[#9ca3af]">{desc}</p>
                  </div>
                </div>
              )
            })}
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
