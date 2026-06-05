import type { Metadata } from 'next'
import DnsLeakTool from './DnsLeakTool'

export const metadata: Metadata = {
  title: 'DNS Leak Test — Free WebRTC & DNS Leak Checker',
  description:
    'Test for DNS leaks and WebRTC IP leaks. See if your proxy or VPN is leaking your real IP address. Free, no sign-up required.',
  keywords: [
    'dns leak test', 'dns leak checker', 'webrtc leak test', 'webrtc ip leak',
    'proxy dns leak', 'vpn dns leak', 'is my vpn leaking', 'ip leak test',
    'dns leak fix', 'check dns leak',
  ],
  openGraph: {
    title: 'DNS & WebRTC Leak Test — v-proxies Tools',
    description: 'Check if your proxy or VPN is leaking your real IP via DNS or WebRTC.',
    url: 'https://tools.vproxies.app/tools/dns-leak',
    type: 'website',
  },
  alternates: { canonical: 'https://tools.vproxies.app/tools/dns-leak' },
}

const FAQ = [
  {
    q: 'What is a DNS leak?',
    a: 'A DNS leak occurs when your DNS queries (the process of translating domain names to IP addresses) are sent outside your proxy or VPN tunnel — typically to your ISP\'s DNS server. This reveals which websites you\'re visiting even if your IP is hidden.',
  },
  {
    q: 'What is a WebRTC IP leak?',
    a: 'WebRTC is a browser technology for peer-to-peer communication. It can expose your real local and public IP addresses even when using a proxy or VPN — because it uses ICE candidates that bypass the HTTP proxy tunnel.',
  },
  {
    q: 'How do I fix a WebRTC leak?',
    a: 'In Firefox: set media.peerconnection.enabled to false in about:config. In Chrome: use an extension like "WebRTC Leak Prevent" or disable WebRTC via a flag. In Brave: use the built-in WebRTC leak protection setting.',
  },
  {
    q: 'Do proxies protect against DNS leaks?',
    a: 'HTTP/SOCKS proxies do NOT protect against DNS leaks by default — your browser still resolves DNS using your system or ISP resolver. Only proxies with built-in DNS handling (like SOCKS5 with remote DNS) or VPNs that tunnel DNS traffic prevent leaks.',
  },
  {
    q: 'What does "reverse DNS" show?',
    a: 'Reverse DNS (rDNS) maps an IP address back to a hostname. It\'s often set by ISPs and hosting providers and can reveal the owner of an IP even if the IP itself is unfamiliar.',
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

export default function DnsLeakPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 md:px-6 py-10 md:py-16">
        <div className="mb-8">
          <div className="flex items-center gap-2 text-xs text-[#6b7280] font-mono mb-4">
            <a href="/" className="hover:text-white transition-colors">Tools</a>
            <span>/</span>
            <span className="text-[#9ca3af]">DNS Leak Test</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">DNS Leak Test</h1>
          <p className="text-[#9ca3af] text-sm md:text-base max-w-2xl">
            Check if your proxy or VPN is leaking your real IP via DNS queries or WebRTC. Compares your HTTP visible IP against WebRTC-discovered IPs.
          </p>
        </div>

        <div className="bg-[#0f0f0f] border border-[#1a1a1a] rounded-2xl p-4 md:p-6 mb-12">
          <DnsLeakTool />
        </div>

        <div className="mb-12 p-5 rounded-xl border border-[#22c55e30] bg-[#22c55e08] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-white mb-0.5">Proxies that don&apos;t leak</p>
            <p className="text-xs text-[#9ca3af]">Residential IPs · SOCKS5 with remote DNS · Zero proxy headers · Elite anonymity</p>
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
          <h2 className="text-xl font-bold text-white mb-4">Understanding IP Leaks</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            {[
              {
                title: 'DNS Leak',
                color: '#f59e0b',
                items: [
                  'DNS queries bypass the proxy tunnel',
                  'Your ISP sees which domains you visit',
                  'Fix: use SOCKS5 with remote DNS or a VPN',
                ],
              },
              {
                title: 'WebRTC Leak',
                color: '#ef4444',
                items: [
                  'Browser WebRTC exposes local/public IPs',
                  'Bypasses HTTP proxy configuration',
                  'Fix: disable WebRTC or use browser extension',
                ],
              },
            ].map(({ title, color, items }) => (
              <div key={title} className="p-4 rounded-xl border bg-[#0a0a0a]"
                style={{ borderColor: `${color}30` }}>
                <p className="text-sm font-bold mb-2" style={{ color }}>{title}</p>
                <ul className="space-y-1">
                  {items.map(item => (
                    <li key={item} className="text-xs text-[#9ca3af] flex gap-2">
                      <span style={{ color }}>›</span>{item}
                    </li>
                  ))}
                </ul>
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
