/**
 * Site identity and the BuyProxy catalogue the tools link to.
 *
 * SITE_URL is the domain this tools site is served from (Render custom domain). It feeds canonical URLs,
 * Open Graph URLs, the sitemap and robots.txt. Override it with NEXT_PUBLIC_SITE_URL if the domain changes.
 * The site moved here from tools.v-proxies.com on 2027-01-01; next.config.ts redirects the old host.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://tools.buyproxy.org').replace(/\/+$/, '')
export const SITE_NAME = 'BuyProxy Tools'
export const BRAND = 'BuyProxy'

/** Absolute URL on this site, for canonical and Open Graph tags. */
export function siteUrl(path = '/'): string {
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`
}

export const BUYPROXY_URL = 'https://www.buyproxy.org'
export const GITHUB_URL = 'https://github.com/DishantSinghDev2/buyproxy-tools'
export const EXTENSION_URL =
  'https://chromewebstore.google.com/detail/buyproxy-extension-for-pr/fjaojhapmoiodbcmpbiphefjkmjmjpaf'

/**
 * A link to buyproxy.org, tagged so BuyProxy's analytics can tell which tool page sent the visit.
 * `placement` is a short slug such as "proxy-tester-cta" or "header".
 */
export function buyproxyUrl(path = '/', placement = 'site'): string {
  const url = new URL(path, BUYPROXY_URL)
  url.searchParams.set('utm_source', 'buyproxy-tools')
  url.searchParams.set('utm_medium', 'referral')
  url.searchParams.set('utm_campaign', 'free-tools')
  url.searchParams.set('utm_content', placement)
  return url.toString()
}

export interface BuyProxyProduct {
  key: string
  name: string
  path: string
  /** Starting price exactly as buyproxy.org shows it. */
  price: string
  unit: string
  blurb: string
}

/**
 * Starting prices as listed on buyproxy.org (checked 2 Dec 2026). BuyProxy reads its prices from a live rate card,
 * so re-check them on the product pages when they change.
 */
export const PER_GB_PRODUCTS: BuyProxyProduct[] = [
  {
    key: 'residential',
    name: 'Residential Proxies',
    path: '/residential-proxies',
    price: '$0.99',
    unit: '/GB',
    blurb: 'Rotating and sticky home IPs in 195+ countries with country targeting.',
  },
  {
    key: 'datacenter',
    name: 'Datacenter Proxies',
    path: '/datacenter-proxies',
    price: '$0.99',
    unit: '/GB',
    blurb: 'Fast IPv4 datacenter pool billed per GB, with no per-IP fees.',
  },
  {
    key: 'ipv6',
    name: 'IPv6 Proxies',
    path: '/ipv6-proxies',
    price: '$0.29',
    unit: '/GB',
    blurb: 'The lowest per-GB rate, for high-volume jobs on IPv6-ready targets.',
  },
  {
    key: 'isp',
    name: 'ISP Proxies',
    path: '/isp-proxies',
    price: '$1.49',
    unit: '/GB',
    blurb: 'Rotating ISP-registered IPs with datacenter-grade speed.',
  },
  {
    key: 'premium',
    name: 'Premium Residential',
    path: '/premium-residential-proxies',
    price: '$2.99',
    unit: '/GB',
    blurb: 'State, city and ASN targeting, with a sticky session length you set.',
  },
  {
    key: 'mobile',
    name: 'Mobile Proxies',
    path: '/mobile-proxies',
    price: '$3.99',
    unit: '/GB',
    blurb: 'Real 4G/5G carrier IPs in 100+ countries, with no device rental.',
  },
]

export const DEDICATED_PRODUCTS: BuyProxyProduct[] = [
  {
    key: 'static-isp',
    name: 'Static ISP Proxies',
    path: '/static-isp-proxies',
    price: '$4.30',
    unit: '/IP',
    blurb: 'Dedicated static ISP IPs by country, rented from 1 week to 12 months.',
  },
  {
    key: 'dedicated-ipv4',
    name: 'Dedicated IPv4',
    path: '/dedicated-ipv4-proxies',
    price: '$1.58',
    unit: '/IP',
    blurb: 'Private datacenter IPv4 proxies by country. Paid once, no auto-renewal.',
  },
  {
    key: 'dedicated-ipv6',
    name: 'Dedicated IPv6',
    path: '/dedicated-ipv6-proxies',
    price: '$1.99',
    unit: '/10 IPs',
    blurb: 'Dedicated IPv6 proxies from 10 IPs, rented by country.',
  },
  {
    key: 'isp-unlimited',
    name: 'Unlimited ISP Proxies',
    path: '/isp-unlimited-proxies',
    price: '$78',
    unit: '/month',
    blurb: 'Unmetered bandwidth on ISP IPs at a fixed monthly price.',
  },
  {
    key: 'dedicated-mobile',
    name: 'Dedicated Mobile',
    path: '/dedicated-mobile-proxies',
    price: '$72',
    unit: '/IP',
    blurb: 'Shared or dedicated mobile IPs by country and carrier.',
  },
  {
    key: 'scraper-api',
    name: 'Scraper API',
    path: '/scraper-api',
    price: '$2.23',
    unit: '/1K calls',
    blurb: 'Pay-per-call API for social, marketplace and ad-library data.',
  },
]

export const ALL_PRODUCTS = [...PER_GB_PRODUCTS, ...DEDICATED_PRODUCTS]

export function product(key: string): BuyProxyProduct {
  const found = ALL_PRODUCTS.find(p => p.key === key)
  if (!found) throw new Error(`Unknown BuyProxy product: ${key}`)
  return found
}

/** Facts BuyProxy states on its own site, reused in CTA lines so every page says the same thing. */
export const FACTS = {
  countries: '195+ countries',
  protocols: 'HTTP, HTTPS and SOCKS5',
  minimum: '$5 minimum top-up',
  credits: 'credits never expire',
  planRate: 'plans from $0.50/GB',
}
