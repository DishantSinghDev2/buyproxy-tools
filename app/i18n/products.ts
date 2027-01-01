import { ALL_PRODUCTS, buyproxyUrl, type BuyProxyProduct } from '../lib/site'

/** BuyProxy product text on the localized pages; names, blurbs and units are keyed like the catalogue in lib/site.ts. */
export interface ProductStrings {
  /** Above the price in a call to action: "{name} from". */
  ctaFrom: string
  /** On a product card: "from {price}", where {price} includes the unit. */
  cardFrom: string
  perGb: string
  dedicated: string
  units: Record<string, string>
  items: Record<string, { name: string; blurb: string }>
}

/** Languages buyproxy.org has its own pages in, and which of its pages exist in them. */
const BUYPROXY_LANGS = ['es', 'fr', 'pt', 'de', 'ar']
const BUYPROXY_LOCALIZED = [
  '/residential-proxies', '/premium-residential-proxies', '/isp-proxies', '/mobile-proxies', '/datacenter-proxies',
  '/ipv6-proxies',
]

/** The path of a buyproxy.org page in a language, or the English page where there is no translation. */
export function buyproxyPath(lang: string | undefined, path: string): string {
  return lang && BUYPROXY_LANGS.includes(lang) && BUYPROXY_LOCALIZED.includes(path) ? `/${lang}${path}` : path
}

/** A tagged buyproxy.org link from a localized page; the placement gets the language, so reports can split by it. */
export function localBuyproxyUrl(lang: string | undefined, path: string, placement: string): string {
  return buyproxyUrl(buyproxyPath(lang, path), lang ? `${placement}-${lang}` : placement)
}

/**
 * Prices that changed on buyproxy.org (checked 19 Dec 2026). The English pages still show the older ones from
 * lib/site.ts; once those are updated, this override can go.
 */
const CURRENT_PRICES: Record<string, string> = { premium: '$1.99', 'static-isp': '$3.98', 'dedicated-ipv4': '$1.34' }

/** A product's starting price as buyproxy.org shows it today. */
export function currentPrice(key: string): string | undefined {
  return CURRENT_PRICES[key] ?? ALL_PRODUCTS.find(x => x.key === key)?.price
}

/** A product with its text in the page's language. */
export function localProduct(key: string, t: ProductStrings): BuyProxyProduct {
  const p = ALL_PRODUCTS.find(x => x.key === key)
  if (!p) throw new Error(`Unknown BuyProxy product: ${key}`)
  return { ...p, ...t.items[key], price: CURRENT_PRICES[key] ?? p.price, unit: t.units[p.unit] ?? p.unit }
}
