import type { Metadata } from 'next'
import EarlyFetch from '../../../components/EarlyFetch'
import { LocalProductCta } from '../../../components/LocalProducts'
import ToolPageView from '../../../components/ToolPageView'
import BandwidthCalculatorTool from '../../../components/tools/BandwidthCalculatorTool'
import BlacklistCheckerTool from '../../../components/tools/BlacklistCheckerTool'
import BrowserFingerprintTool from '../../../components/tools/BrowserFingerprintTool'
import DnsLeakTool from '../../../components/tools/DnsLeakTool'
import DnsLookupTool from '../../../components/tools/DnsLookupTool'
import HeadersTool from '../../../components/tools/HeadersTool'
import IpLookupTool from '../../../components/tools/IpLookupTool'
import { MyIpLive, UserAgentLive } from '../../../components/tools/LiveTools'
import PortScannerTool from '../../../components/tools/PortScannerTool'
import ProxyFormatConverterTool from '../../../components/tools/ProxyFormatConverterTool'
import ProxyTesterTool from '../../../components/tools/ProxyTesterTool'
import Socks5GeneratorTool from '../../../components/tools/Socks5GeneratorTool'
import SpeedTestTool from '../../../components/tools/SpeedTestTool'
import SubnetCalculatorTool from '../../../components/tools/SubnetCalculatorTool'
import type { ToolSlug } from '../../../i18n/chrome-strings'
import { getDictionary, type Dictionary } from '../../../i18n/content'
import { getLocale, localPath, openGraphBase } from '../../../i18n/locales'
import { localBuyproxyUrl, localProduct } from '../../../i18n/products'
import { PER_GB_PRODUCTS, siteUrl } from '../../../lib/site'

/**
 * A translated tool page. Most are prerendered by [tool]/page.tsx; My IP and the user agent checker show the visitor's
 * own result in the HTML, so they have their own dynamic routes next to it, which render through here too.
 */

/** Tools whose page is rendered for each visitor, in tools/<slug>/page.tsx. */
export const LIVE_TOOLS: ToolSlug[] = ['my-ip', 'user-agent']

/** The product each tool's call to action shows; some buttons go to the pricing page instead. */
const CTA_PRODUCT: Record<ToolSlug, { key: string; path?: string }> = {
  'proxy-tester': { key: 'residential' },
  'my-ip': { key: 'residential' },
  'dns-leak': { key: 'residential' },
  'ip-lookup': { key: 'premium' },
  'user-agent': { key: 'residential' },
  'port-scanner': { key: 'residential', path: '/pricing' },
  'headers': { key: 'residential' },
  'speed-test': { key: 'isp' },
  'socks5-generator': { key: 'residential' },
  'blacklist-checker': { key: 'residential' },
  'browser-fingerprint': { key: 'residential' },
  'bandwidth-calculator': { key: 'residential', path: '/pricing' },
  'dns-lookup': { key: 'residential' },
  'proxy-format-converter': { key: 'residential' },
  'subnet-calculator': { key: 'ipv6' },
}

function Tool({ tool, lang, dict }: { tool: ToolSlug; lang: string; dict: Dictionary }) {
  const { tools, errors } = dict
  switch (tool) {
    case 'proxy-tester': return <ProxyTesterTool t={tools.proxyTester} errors={errors} lang={lang} />
    case 'my-ip': return <MyIpLive t={tools.myIp} lang={lang} />
    case 'dns-leak': return <><DnsLeakTool t={tools.dnsLeak} lang={lang} /><EarlyFetch url="/api/dns-check" /></>
    case 'ip-lookup': return <IpLookupTool t={tools.ipLookup} errors={errors} lang={lang} />
    case 'user-agent': return <UserAgentLive t={tools.userAgent} />
    case 'port-scanner': return <PortScannerTool t={tools.portScanner} errors={errors} />
    case 'headers': return <><HeadersTool t={tools.headers} /><EarlyFetch url="/api/proxy-judge" /></>
    case 'speed-test': return <SpeedTestTool t={tools.speedTest} />
    case 'socks5-generator': return <Socks5GeneratorTool t={tools.socks5} />
    case 'blacklist-checker': return <BlacklistCheckerTool t={tools.blacklist} />
    case 'browser-fingerprint': return <BrowserFingerprintTool t={tools.fingerprint} lang={lang} />
    case 'bandwidth-calculator': {
      const plans = PER_GB_PRODUCTS.map(p => {
        const local = localProduct(p.key, dict.products)
        return { key: p.key, name: local.name, price: local.price, href: localBuyproxyUrl(lang, p.path, 'bandwidth-calculator-plans') }
      })
      return <BandwidthCalculatorTool t={tools.bandwidth} lang={lang} plans={plans} />
    }
    case 'dns-lookup': return <DnsLookupTool t={tools.dnsLookup} />
    case 'proxy-format-converter': return <ProxyFormatConverterTool t={tools.formatConverter} />
    case 'subnet-calculator': return <SubnetCalculatorTool t={tools.subnet} lang={lang} copy={[tools.socks5.copy, tools.socks5.copied]} />
  }
}

export function toolMetadata(lang: string, tool: ToolSlug): Metadata {
  const page = getDictionary(lang).toolPages[tool]
  const url = siteUrl(localPath(lang, `/tools/${tool}`))
  return {
    title: page.title,
    description: page.description,
    keywords: page.keywords,
    openGraph: { ...openGraphBase(lang), title: page.ogTitle, description: page.ogDescription, url, type: 'website' },
    alternates: { canonical: url },
  }
}

export function LocalizedToolPage({ lang, tool }: { lang: string; tool: ToolSlug }) {
  const dict = getDictionary(lang)
  const page = dict.toolPages[tool]
  const product = CTA_PRODUCT[tool]
  const extra = tool in dict.toolPagesExtra ? dict.toolPagesExtra[tool as keyof Dictionary['toolPagesExtra']] : undefined

  return (
    <ToolPageView
      page={page}
      extra={extra}
      url={siteUrl(localPath(lang, `/tools/${tool}`))}
      homeHref={localPath(lang, '/')}
      homeUrl={siteUrl(localPath(lang, '/'))}
      homeName={dict.toolsCrumb}
      faqHeading={dict.faqHeading}
      htmlLang={getLocale(lang)?.htmlLang ?? lang}
      tool={<Tool tool={tool} lang={lang} dict={dict} />}
      cta={
        <LocalProductCta
          lang={lang}
          t={dict.products}
          title={page.cta.title}
          detail={page.cta.detail}
          label={page.cta.label}
          productKey={product.key}
          path={product.path}
          placement={`${tool}-cta`}
        />
      }
    />
  )
}
