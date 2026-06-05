import type { Metadata } from 'next'
import IpLookupTool from './IpLookupTool'

export const metadata: Metadata = {
  title: 'IP Address Lookup — Free IP Info Tool',
  description:
    'Look up any IP address or domain: geolocation, ISP, ASN, organization, timezone, and proxy/VPN/hosting detection. Free, no sign-up required.',
  keywords: [
    'ip lookup', 'ip address lookup', 'ip location lookup', 'find ip location', 'ip address finder',
    'ip geolocation', 'ip address info', 'check ip address', 'ip address locator', 'asn lookup',
  ],
  openGraph: {
    title: 'IP Address Lookup Tool — v-proxies Tools',
    description: 'Look up any IP: country, city, ISP, ASN, and proxy/VPN detection.',
    url: 'https://tools.vproxies.app/tools/ip-lookup',
    type: 'website',
  },
  alternates: { canonical: 'https://tools.vproxies.app/tools/ip-lookup' },
}

const FAQ = [
  {
    q: 'What information can I get from an IP address?',
    a: 'An IP lookup returns the approximate country, region, and city; the ISP or organization that owns the IP block; the Autonomous System Number (ASN); timezone; and flags for proxy, VPN, hosting, or mobile network classification.',
  },
  {
    q: 'How accurate is IP geolocation?',
    a: 'Country-level accuracy is typically 99%+. Region (state/province) accuracy is around 80–90%. City-level accuracy varies widely — it may be off by dozens to hundreds of kilometers, especially for mobile or satellite IPs.',
  },
  {
    q: 'Can I look up a domain name instead of an IP?',
    a: 'Yes. Enter a domain like "google.com" and the tool will resolve it to an IP first, then return the geolocation data for that IP.',
  },
  {
    q: 'What does the proxy flag mean?',
    a: 'The proxy/VPN flag indicates the IP is registered to or used by a known proxy service, VPN provider, or Tor exit node. Sites use this flag to decide whether to block or challenge requests.',
  },
  {
    q: 'Why does an IP show a different location than expected?',
    a: 'IP-to-location mapping is based on registration data — where the IP block was allocated — not the physical location of the device using it. Corporate VPNs, CDNs, and ISPs that reassign IP blocks frequently cause location mismatches.',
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

export default function IpLookupPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 md:px-6 py-10 md:py-16">
        <div className="mb-8">
          <div className="flex items-center gap-2 text-xs text-[#6b7280] font-mono mb-4">
            <a href="/" className="hover:text-white transition-colors">Tools</a>
            <span>/</span>
            <span className="text-[#9ca3af]">IP Lookup</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">IP Address Lookup</h1>
          <p className="text-[#9ca3af] text-sm md:text-base max-w-2xl">
            Enter any IP address or domain to get geolocation, ISP, ASN, organization, timezone, and proxy/VPN detection data.
          </p>
        </div>

        <div className="bg-[#0f0f0f] border border-[#1a1a1a] rounded-2xl p-4 md:p-6 mb-12">
          <IpLookupTool />
        </div>

        <div className="mb-12 p-5 rounded-xl border border-[#22c55e30] bg-[#22c55e08] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-white mb-0.5">Need IPs from specific countries or cities?</p>
            <p className="text-xs text-[#9ca3af]">196+ countries · City-level targeting · Residential &amp; mobile pools</p>
          </div>
          <a
            href="https://v-proxies.com"
            target="_blank"
            rel="noopener noreferrer"
            className="flex-shrink-0 px-4 py-2 rounded-lg text-sm font-semibold"
            style={{ background: '#22c55e', color: '#000' }}
          >
            Get Proxies →
          </a>
        </div>

        <div className="prose prose-invert max-w-none">
          <h2 className="text-xl font-bold text-white mb-4">What Is an IP Lookup?</h2>
          <p className="text-[#9ca3af] text-sm leading-relaxed mb-6">
            An <strong className="text-white">IP address lookup</strong> (also called IP geolocation or IP WHOIS) is the process of finding information associated with an IP address. This includes the country, region, and city where the IP is registered; the ISP or organization that owns the IP block; the Autonomous System Number (ASN); and metadata like whether the IP belongs to a proxy, VPN, hosting provider, or mobile network.
          </p>

          <h2 className="text-xl font-bold text-white mb-4 mt-8">What Is an ASN?</h2>
          <p className="text-[#9ca3af] text-sm leading-relaxed mb-6">
            An <strong className="text-white">Autonomous System Number (ASN)</strong> is a unique identifier assigned to a network that connects to the internet. ISPs, cloud providers, universities, and large corporations each have their own ASN. ASNs are used for internet routing — routers use them to decide how to forward packets across the global internet. Knowing the ASN of an IP tells you exactly which network (and therefore which organization) owns it.
          </p>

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
