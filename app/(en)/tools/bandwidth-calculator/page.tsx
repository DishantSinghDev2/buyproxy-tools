import type { Metadata } from 'next'
import ProductCta from '../../../components/ProductCta'
import ToolPageView from '../../../components/ToolPageView'
import BandwidthCalculatorTool from '../../../components/tools/BandwidthCalculatorTool'
import { MORE_EN } from '../../../i18n/content'
import { currentPrice } from '../../../i18n/products'
import { PER_GB_PRODUCTS, buyproxyUrl, siteUrl } from '../../../lib/site'

/** The page's text is in content/en/tools-more.json, shared with its translations. */
const page = MORE_EN.toolPages['bandwidth-calculator']
const url = siteUrl('/tools/bandwidth-calculator')

/** Today's per-GB prices, linked to each plan. */
const PLANS = PER_GB_PRODUCTS.map(p => ({
  key: p.key,
  name: p.name,
  price: currentPrice(p.key) ?? p.price,
  href: buyproxyUrl(p.path, 'bandwidth-calculator-plans'),
}))

export const metadata: Metadata = {
  title: page.title,
  description: page.description,
  keywords: page.keywords,
  openGraph: { title: page.ogTitle, description: page.ogDescription, url, type: 'website' },
  alternates: { canonical: url },
}

export default function Page() {
  return (
    <ToolPageView
      page={page}
      url={url}
      homeHref="/"
      homeUrl={siteUrl('/')}
      homeName="Tools"
      faqHeading="Frequently Asked Questions"
      tool={<BandwidthCalculatorTool plans={PLANS} />}
      cta={
        <ProductCta
          title={page.cta.title}
          detail={page.cta.detail}
          label={page.cta.label}
          productKey="residential"
          path="/pricing"
          placement="bandwidth-calculator-cta"
        />
      }
    />
  )
}
