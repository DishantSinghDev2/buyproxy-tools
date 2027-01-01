import { BUYPROXY_URL, SITE_NAME } from '../lib/site'

/**
 * Structured data for a tool page, next to its FAQPage: the tool as a free WebApplication, and the breadcrumb trail
 * (Tools › this tool). No ratings or reviews: the site doesn't collect any, and Google ignores made-up ones.
 */
export default function ToolSchema({ name, crumb = name, description, url, homeUrl, homeName, lang = 'en' }: {
  name: string
  /** The page's name in the breadcrumb, when shorter than its heading. */
  crumb?: string
  description: string
  url: string
  homeUrl: string
  homeName: string
  /** The page's language tag, as in <html lang>. */
  lang?: string
}) {
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        name,
        description,
        url,
        inLanguage: lang,
        applicationCategory: 'UtilitiesApplication',
        operatingSystem: 'Any',
        browserRequirements: 'Requires JavaScript',
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        isPartOf: { '@type': 'WebSite', name: SITE_NAME, url: homeUrl },
        publisher: { '@type': 'Organization', name: 'BuyProxy', url: BUYPROXY_URL },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: homeName, item: homeUrl },
          { '@type': 'ListItem', position: 2, name: crumb, item: url },
        ],
      },
    ],
  }
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
}
