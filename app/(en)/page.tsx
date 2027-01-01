import type { Metadata } from 'next'
import Link from 'next/link'
import ProductGrid from '../components/ProductGrid'
import { NEW_TOOL_ICONS, NEW_TOOL_SLUGS } from '../i18n/chrome-strings'
import { MORE_EN } from '../i18n/content'
import { FACTS, buyproxyUrl, siteUrl } from '../lib/site'

export const metadata: Metadata = {
  title: 'Free Proxy Tools — Proxy Tester, IP Checker & More',
  description:
    'Free online proxy tools: proxy tester, IP checker, DNS leak test, user agent checker and more. No sign-up required.',
  alternates: { canonical: siteUrl('/') },
  openGraph: { url: siteUrl('/') },
}

const TOOLS = [
  {
    name: 'Proxy Tester',
    description: 'Test HTTP, SOCKS4 & SOCKS5 proxies in bulk. Check speed, exit IP, geolocation, ISP, and anonymity level.',
    href: '/tools/proxy-tester',
    status: 'live' as const,
    icon: '⚡',
    keywords: ['bulk', 'anonymity', 'latency', 'geolocation'],
  },
  {
    name: 'What Is My IP',
    description: 'See your public IP address, ISP, ASN, and location. Detect proxy and VPN flags.',
    href: '/tools/my-ip',
    status: 'live' as const,
    icon: '🌐',
    keywords: ['IPv4', 'IPv6', 'location'],
  },
  {
    name: 'DNS Leak Test',
    description: 'Check if your DNS requests are leaking outside your proxy or VPN tunnel. WebRTC leak detection included.',
    href: '/tools/dns-leak',
    status: 'live' as const,
    icon: '🔒',
    keywords: ['privacy', 'VPN', 'DNS'],
  },
  {
    name: 'IP Lookup',
    description: 'Look up detailed information about any IP address — location, ISP, ASN, and proxy/hosting detection.',
    href: '/tools/ip-lookup',
    status: 'live' as const,
    icon: '🔍',
    keywords: ['ASN', 'ISP', 'geolocation'],
  },
  {
    name: 'User Agent Checker',
    description: 'Inspect your browser user agent string and see how you appear to websites. Parse any custom UA.',
    href: '/tools/user-agent',
    status: 'live' as const,
    icon: '🖥',
    keywords: ['browser', 'fingerprint'],
  },
  {
    name: 'Port Scanner',
    description: 'Scan open TCP ports on any host or proxy server. Verify reachability and service availability.',
    href: '/tools/port-scanner',
    status: 'live' as const,
    icon: '📡',
    keywords: ['TCP', 'firewall', 'connectivity'],
  },
  {
    name: 'HTTP Headers Inspector',
    description: 'See the exact HTTP headers your proxy or browser sends. Detect proxy-revealing headers.',
    href: '/tools/headers',
    status: 'live' as const,
    icon: '📋',
    keywords: ['anonymity', 'headers', 'Via'],
  },
  {
    name: 'Proxy Speed Test',
    description: 'Measure download speed, upload speed, and ping through your proxy connection.',
    href: '/tools/speed-test',
    status: 'live' as const,
    icon: '🚀',
    keywords: ['bandwidth', 'speed', 'Mbps'],
  },
  // The tools added in January 2027; their text is in content/en/tools-more.json.
  ...NEW_TOOL_SLUGS.map(slug => ({
    ...MORE_EN.home[slug],
    href: `/tools/${slug}`,
    status: 'live' as const,
    icon: NEW_TOOL_ICONS[slug],
  })),
]

export default function HomePage() {
  return (
    <main className="flex-1 w-full max-w-5xl mx-auto px-4 md:px-6 py-10 md:py-16">
      {/* Hero */}
      <div className="mb-12">
        <p className="text-xs font-mono text-brand-ink mb-3 tracking-widest uppercase">Free Tools</p>
        <h1 className="text-3xl md:text-5xl font-semibold tracking-tight text-ink mb-3">
          Proxy &amp; Network Tools
        </h1>
        <p className="text-ink-2 text-base md:text-lg max-w-xl">
          Free, server-side tools for testing proxies, checking IPs, and diagnosing network privacy. No sign-up, no rate limits.
        </p>
      </div>

      {/* Tools grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {TOOLS.map(tool => (
          tool.status === 'live' ? (
            <Link
              key={tool.name}
              href={tool.href}
              className="group block p-5 rounded-2xl border border-line bg-surface hover:border-ink-4 hover:shadow-sm transition-all duration-200"
            >
              <ToolCard tool={tool} />
            </Link>
          ) : (
            <div
              key={tool.name}
              className="block p-5 rounded-2xl border border-line bg-muted opacity-60 cursor-default"
            >
              <ToolCard tool={tool} />
            </div>
          )
        ))}
      </div>

      {/* CTA */}
      <section className="mt-16 p-6 md:p-8 rounded-2xl border border-line bg-muted">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-6">
          <div>
            <p className="text-lg font-semibold text-ink mb-1">Need proxies that actually work?</p>
            <p className="text-sm text-ink-2">
              BuyProxy: {FACTS.countries} · {FACTS.protocols} · {FACTS.credits} · residential from $0.99/GB
            </p>
          </div>
          <div className="flex gap-2 flex-shrink-0">
            <a
              href={buyproxyUrl('/residential-proxies', 'home-cta')}
              target="_blank"
              rel="noopener"
              className="btn-primary inline-block px-5 py-2 rounded-lg text-sm font-semibold"
            >
              Get Residential Proxies →
            </a>
            <a
              href={buyproxyUrl('/pricing', 'home-cta')}
              target="_blank"
              rel="noopener"
              className="btn-secondary inline-block px-4 py-2 rounded-lg text-sm font-semibold"
            >
              Pricing
            </a>
          </div>
        </div>
        <ProductGrid placement="home-products" />
      </section>
    </main>
  )
}

function ToolCard({ tool }: { tool: typeof TOOLS[number] }) {
  return (
    <>
      <div className="flex items-start justify-between mb-3">
        <span className="text-2xl">{tool.icon}</span>
        {tool.status === 'live' ? (
          <span className="tag text-[10px] font-mono px-1.5 py-0.5 rounded uppercase tracking-wider">
            Live
          </span>
        ) : (
          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded uppercase tracking-wider bg-subtle text-ink-3">
            Soon
          </span>
        )}
      </div>
      <h2 className="text-sm font-semibold text-ink mb-1.5 group-hover:text-brand-ink transition-colors">
        {tool.name}
      </h2>
      <p className="text-xs text-ink-3 leading-relaxed mb-3">{tool.description}</p>
      <div className="flex flex-wrap gap-1.5">
        {tool.keywords.map(k => (
          <span key={k} className="text-[10px] font-mono text-ink-3 bg-subtle px-1.5 py-0.5 rounded">
            {k}
          </span>
        ))}
      </div>
    </>
  )
}
