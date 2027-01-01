import type { Metadata } from 'next'
import ProductCta from '../../../components/ProductCta'
import ToolPageView from '../../../components/ToolPageView'
import BrowserFingerprintTool from '../../../components/tools/BrowserFingerprintTool'
import { MORE_EN } from '../../../i18n/content'
import { siteUrl } from '../../../lib/site'

/** The page's text is in content/en/tools-more.json, shared with its translations. */
const page = MORE_EN.toolPages['browser-fingerprint']
const url = siteUrl('/tools/browser-fingerprint')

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
      tool={<BrowserFingerprintTool />}
      cta={
        <ProductCta
          title={page.cta.title}
          detail={page.cta.detail}
          label={page.cta.label}
          productKey="residential"
          placement="browser-fingerprint-cta"
        />
      }
    />
  )
}
