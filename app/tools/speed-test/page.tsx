import type { Metadata } from 'next'
import SpeedTestTool from './SpeedTestTool'

export const metadata: Metadata = {
  title: 'Proxy Speed Test — Free Online Internet Speed Checker',
  description:
    'Test your connection speed through your proxy or directly. Measure download, upload, and ping. Free, server-side speed test with no sign-up required.',
  keywords: [
    'proxy speed test', 'internet speed test', 'connection speed test', 'proxy bandwidth test',
    'download speed test', 'upload speed test', 'ping test', 'network speed checker',
  ],
  openGraph: {
    title: 'Proxy Speed Test — v-proxies Tools',
    description: 'Test download speed, upload speed, and ping. Free, no sign-up.',
    url: 'https://tools.vproxies.app/tools/speed-test',
    type: 'website',
  },
  alternates: { canonical: 'https://tools.vproxies.app/tools/speed-test' },
}

const FAQ = [
  {
    q: 'What does this speed test measure?',
    a: 'The test measures three metrics: Ping (latency in milliseconds), Download speed (how fast your browser receives data from our server), and Upload speed (how fast your browser sends data to our server).',
  },
  {
    q: 'How do I test my proxy speed?',
    a: 'Configure your browser to use your proxy, then run this speed test. The results will reflect your connection speed through the proxy — including any overhead added by the proxy layer.',
  },
  {
    q: 'Why is my proxy slower than my direct connection?',
    a: 'All proxies add latency — traffic must travel through an extra server. Residential and mobile proxies are often slower than datacenter proxies because they route through real devices. Geographic distance to the proxy also matters.',
  },
  {
    q: 'What download speed do I need for proxy use?',
    a: 'For web scraping: 1–5 Mbps per thread is typical. For streaming: 5–25 Mbps depending on quality. For large-scale data collection: 100+ Mbps with multiple threads. Residential proxies are speed-limited by the host device.',
  },
  {
    q: 'What is a good ping for a proxy?',
    a: 'For local proxies: under 20ms. For regional proxies: 20–100ms. For intercontinental proxies: 100–300ms. High ping (above 500ms) significantly impacts interactive use cases.',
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

export default function SpeedTestPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 md:px-6 py-10 md:py-16">
        <div className="mb-8">
          <div className="flex items-center gap-2 text-xs text-[#6b7280] font-mono mb-4">
            <a href="/" className="hover:text-white transition-colors">Tools</a>
            <span>/</span>
            <span className="text-[#9ca3af]">Speed Test</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">Proxy Speed Test</h1>
          <p className="text-[#9ca3af] text-sm md:text-base max-w-2xl">
            Measure your download speed, upload speed, and ping. Configure your browser to use a proxy first to test proxy throughput.
          </p>
        </div>

        <div className="bg-[#0f0f0f] border border-[#1a1a1a] rounded-2xl p-4 md:p-6 mb-12">
          <SpeedTestTool />
        </div>

        <div className="mb-12 p-5 rounded-xl border border-[#22c55e30] bg-[#22c55e08] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-white mb-0.5">Slow proxy? Try v-proxies — 99.97% uptime, low latency</p>
            <p className="text-xs text-[#9ca3af]">Datacenter proxies from $0.50/GB · Residential from $0.99/GB · Unlimited threads</p>
          </div>
          <a
            href="https://v-proxies.com"
            target="_blank"
            rel="noopener noreferrer"
            className="flex-shrink-0 px-4 py-2 rounded-lg text-sm font-semibold"
            style={{ background: '#22c55e', color: '#000' }}
          >
            View Plans →
          </a>
        </div>

        <div className="prose prose-invert max-w-none">
          <h2 className="text-xl font-bold text-white mb-4">Speed Benchmarks for Proxy Types</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            {[
              { type: 'Datacenter', dl: '100–1000 Mbps', ping: '< 20 ms', use: 'Scraping, data collection, high-volume automation', color: '#22c55e' },
              { type: 'Residential', dl: '5–50 Mbps', ping: '50–200 ms', use: 'Social media, e-commerce, anti-detect browsers', color: '#3b82f6' },
              { type: 'Mobile (4G/5G)', dl: '10–100 Mbps', ping: '30–150 ms', use: 'App testing, carrier-level bypass, mobile targets', color: '#a855f7' },
            ].map(({ type, dl, ping, use, color }) => (
              <div key={type} className="p-4 rounded-xl border bg-[#0a0a0a]"
                style={{ borderColor: `${color}30` }}>
                <p className="text-sm font-bold mb-2" style={{ color }}>{type}</p>
                <div className="space-y-1.5 text-xs text-[#9ca3af]">
                  <p>Download: <span className="text-white">{dl}</span></p>
                  <p>Ping: <span className="text-white">{ping}</span></p>
                  <p className="mt-2 text-[#6b7280]">{use}</p>
                </div>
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
