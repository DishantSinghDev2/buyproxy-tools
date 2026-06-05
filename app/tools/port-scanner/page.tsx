import type { Metadata } from 'next'
import PortScannerTool from './PortScannerTool'

export const metadata: Metadata = {
  title: 'Port Scanner — Free Online TCP Port Checker',
  description:
    'Scan open TCP ports on any host or proxy server. Check if ports are open or closed, measure response latency, and verify proxy server reachability. Free, server-side.',
  keywords: [
    'port scanner', 'port checker', 'open port checker', 'tcp port scanner',
    'check open ports', 'port scan online', 'is port open', 'proxy port checker',
    'network port scanner', 'port 8080 open',
  ],
  openGraph: {
    title: 'Free Online Port Scanner — v-proxies Tools',
    description: 'Check open TCP ports on any host. Free, server-side port scanning.',
    url: 'https://tools.vproxies.app/tools/port-scanner',
    type: 'website',
  },
  alternates: { canonical: 'https://tools.vproxies.app/tools/port-scanner' },
}

const FAQ = [
  {
    q: 'What is a port scanner?',
    a: 'A port scanner tests whether TCP ports on a remote host are open (accepting connections) or closed (refusing or not responding). It works by attempting a TCP connection to each port and measuring the response.',
  },
  {
    q: 'Why would a proxy port show as closed?',
    a: 'The proxy port may be blocked by a firewall, the proxy service may be offline, or the host may be dropping packets silently. Increase the timeout to rule out slow responses before declaring a port closed.',
  },
  {
    q: 'What is the difference between open, closed, and filtered ports?',
    a: 'Open means the port accepted the connection — a service is listening. Closed means the host actively refused the connection. Filtered means no response was received within the timeout — typically because a firewall is dropping packets.',
  },
  {
    q: 'Can I scan port ranges?',
    a: 'Yes. Enter port ranges like "8080-8090" in addition to individual ports. The tool supports up to 50 ports per scan.',
  },
  {
    q: 'Is this tool scanning from my IP?',
    a: 'No. The scan runs entirely server-side from our infrastructure. The target host sees connections from our server\'s IP, not yours. This also means the results reflect real-world external connectivity to the target.',
  },
  {
    q: 'Are private IP addresses blocked?',
    a: 'Yes. Scanning of localhost, 10.x.x.x, 192.168.x.x, 172.16-31.x.x, and other private ranges is blocked to prevent misuse.',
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

export default function PortScannerPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 md:px-6 py-10 md:py-16">
        <div className="mb-8">
          <div className="flex items-center gap-2 text-xs text-[#6b7280] font-mono mb-4">
            <a href="/" className="hover:text-white transition-colors">Tools</a>
            <span>/</span>
            <span className="text-[#9ca3af]">Port Scanner</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">Online Port Scanner</h1>
          <p className="text-[#9ca3af] text-sm md:text-base max-w-2xl">
            Test TCP ports on any host or proxy server. Check if ports are open, measure latency, and verify proxy server reachability. Runs server-side — your IP stays private.
          </p>
        </div>

        <div className="bg-[#0f0f0f] border border-[#1a1a1a] rounded-2xl p-4 md:p-6 mb-12">
          <PortScannerTool />
        </div>

        <div className="mb-12 p-5 rounded-xl border border-[#22c55e30] bg-[#22c55e08] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-white mb-0.5">Need proxies on specific ports?</p>
            <p className="text-xs text-[#9ca3af]">v-proxies supports HTTP, HTTPS, SOCKS4, and SOCKS5 · Custom port routing available</p>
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
          <h2 className="text-xl font-bold text-white mb-4">Common Proxy Server Ports</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-6">
            {[
              { port: '3128', name: 'Squid Proxy', desc: 'Default HTTP proxy port for the Squid cache server.' },
              { port: '8080', name: 'HTTP Proxy', desc: 'Common alternative HTTP proxy port. Also used by web servers and APIs.' },
              { port: '1080', name: 'SOCKS', desc: 'Default port for SOCKS4 and SOCKS5 proxy servers.' },
              { port: '8888', name: 'HTTP Proxy', desc: 'Another common alternative proxy port, often used by commercial providers.' },
              { port: '443', name: 'HTTPS / SSL', desc: 'HTTPS traffic. Many proxies use this to blend in with normal traffic.' },
              { port: '9090', name: 'HTTP Proxy', desc: 'Used by some proxy gateway software and management interfaces.' },
            ].map(({ port, name, desc }) => (
              <div key={port} className="p-4 rounded-xl border border-[#1a1a1a] bg-[#0a0a0a]">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-mono text-sm font-bold text-white">{port}</span>
                  <span className="text-xs text-[#22c55e]">{name}</span>
                </div>
                <p className="text-xs text-[#6b7280]">{desc}</p>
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
