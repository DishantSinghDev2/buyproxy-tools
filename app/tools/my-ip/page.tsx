import type { Metadata } from 'next'
import MyIpTool from './MyIpTool'

export const metadata: Metadata = {
  title: 'What Is My IP Address — Free IP Checker',
  description:
    'Find your public IP address instantly. See your ISP, location, ASN, timezone, and whether your IP is flagged as a proxy, VPN, or hosting provider. Free, no sign-up.',
  keywords: [
    'what is my ip', 'my ip address', 'find my ip', 'check my ip', 'public ip address',
    'ip address lookup', 'my ip location', 'ip address checker', 'what is my public ip',
  ],
  openGraph: {
    title: 'What Is My IP Address — v-proxies Tools',
    description: 'Instantly see your public IP, ISP, location, ASN, and proxy/VPN detection.',
    url: 'https://tools.vproxies.app/tools/my-ip',
    type: 'website',
  },
  alternates: { canonical: 'https://tools.vproxies.app/tools/my-ip' },
}

const FAQ = [
  {
    q: 'What is a public IP address?',
    a: 'A public IP address is the IP address your ISP assigns to your connection. It\'s visible to every website you visit and can be used to identify your approximate location, ISP, and network type.',
  },
  {
    q: 'What does "proxy detected" mean?',
    a: 'The ip-api database flags IPs associated with known proxy servers, VPNs, or anonymizing networks. If your IP shows as a proxy, websites may restrict or challenge your access.',
  },
  {
    q: 'What does "hosting" mean?',
    a: '"Hosting" means the IP is registered to a data center or cloud provider (like AWS, Google Cloud, or DigitalOcean) rather than a residential ISP. These are common for VPNs and bots.',
  },
  {
    q: 'Why does my IP show the wrong location?',
    a: 'IP geolocation is based on registry data and ISP records, not GPS. It\'s accurate to the country level in ~99% of cases but city-level accuracy varies. Mobile IPs are especially hard to geolocate precisely.',
  },
  {
    q: 'How can I hide my IP address?',
    a: 'Use a proxy or VPN to route your traffic through a different IP address. Residential proxies are the hardest to detect and block, as their IPs come from real ISP-assigned addresses.',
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

export default function MyIpPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 md:px-6 py-10 md:py-16">
        <div className="mb-8">
          <div className="flex items-center gap-2 text-xs text-[#6b7280] font-mono mb-4">
            <a href="/" className="hover:text-white transition-colors">Tools</a>
            <span>/</span>
            <span className="text-[#9ca3af]">What Is My IP</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">What Is My IP Address?</h1>
          <p className="text-[#9ca3af] text-sm md:text-base max-w-2xl">
            See your current public IP address, geolocation, ISP, ASN, and whether you appear as a proxy or VPN to websites.
          </p>
        </div>

        <div className="bg-[#0f0f0f] border border-[#1a1a1a] rounded-2xl p-4 md:p-6 mb-12">
          <MyIpTool />
        </div>

        <div className="mb-12 p-5 rounded-xl border border-[#22c55e30] bg-[#22c55e08] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-white mb-0.5">Want a clean residential IP that won&apos;t get flagged?</p>
            <p className="text-xs text-[#9ca3af]">196+ countries · Undetected by ip-api proxy check · from $0.99/GB</p>
          </div>
          <a
            href="https://v-proxies.com/residential"
            target="_blank"
            rel="noopener noreferrer"
            className="flex-shrink-0 px-4 py-2 rounded-lg text-sm font-semibold transition-colors"
            style={{ background: '#22c55e', color: '#000' }}
          >
            Get Residential →
          </a>
        </div>

        <div className="prose prose-invert max-w-none">
          <h2 className="text-xl font-bold text-white mb-4">How IP Address Detection Works</h2>
          <p className="text-[#9ca3af] text-sm leading-relaxed mb-6">
            Every request your browser makes includes your IP address in the HTTP headers. Our tool reads this directly from the server-side request — so it shows exactly what websites see when you connect to them. We then cross-reference your IP with the <strong className="text-white">ip-api database</strong> to enrich it with geolocation, ISP, ASN, and proxy/VPN flags.
          </p>

          <h2 className="text-xl font-bold text-white mb-4 mt-8">What the Fields Mean</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            {[
              { term: 'ISP', def: 'The company that provides your internet connection. This is what the destination server sees as your network provider.' },
              { term: 'ASN', def: 'Autonomous System Number — a unique identifier for a network on the internet. Used for routing and IP ownership lookups.' },
              { term: 'Organization', def: 'The registered owner of the IP block. May differ from ISP for data centers and cloud providers.' },
              { term: 'Proxy Flag', def: 'Set when ip-api identifies your IP as belonging to a known proxy, VPN, or anonymizing service.' },
              { term: 'Hosting Flag', def: 'Set when your IP is registered to a data center or cloud provider (AWS, GCP, Hetzner, etc.) rather than a residential ISP.' },
              { term: 'Mobile Flag', def: 'Set when the IP is assigned by a mobile carrier. Mobile IPs rotate frequently and are hard to block.' },
            ].map(({ term, def }) => (
              <div key={term} className="p-4 rounded-xl border border-[#1a1a1a] bg-[#0a0a0a]">
                <p className="text-sm font-bold text-white mb-1">{term}</p>
                <p className="text-xs text-[#9ca3af] leading-relaxed">{def}</p>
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
