/* eslint-disable @next/next/no-img-element -- a fixed 64px file needs no resizing on request, and its hashed URL is cached for good */
import Link from 'next/link'
import { CHROME, TOOL_SLUGS, type ChromeStrings } from '../i18n/chrome-strings'
import { localPath } from '../i18n/locales'
import { localBuyproxyUrl, localProduct, type ProductStrings } from '../i18n/products'
import { EXTENSION_URL, GITHUB_URL, PER_GB_PRODUCTS } from '../lib/site'
import LanguageMenu from './LanguageMenu'
import logo from './logo-64.webp'
import logoOnDark from './logo-on-dark-64.webp'

/** Site footer. With no `lang` it is the English one. */
export default function SiteFooter({ lang, t = CHROME, productText, languagesToHome }: { lang?: string; t?: ChromeStrings; productText?: ProductStrings; languagesToHome?: boolean }) {
  const [taglineBefore, taglineAfter] = t.footer.tagline.split('{brand}')
  const products = productText ? PER_GB_PRODUCTS.map(p => localProduct(p.key, productText)) : PER_GB_PRODUCTS
  return (
    <footer className="border-t border-line bg-muted mt-auto">
      <div className="max-w-5xl mx-auto px-4 md:px-6 py-12 grid grid-cols-2 md:grid-cols-4 gap-8 text-sm">
        <div className="col-span-2 md:col-span-1">
          <Link href={localPath(lang, '/')} className="flex items-center gap-2 mb-3">
            <img src={logo.src} alt="" width={24} height={24} className="dark:hidden" />
            <img src={logoOnDark.src} alt="" width={24} height={24} className="hidden dark:block" />
            <span className="font-semibold text-ink">BuyProxy Tools</span>
          </Link>
          <p className="text-xs text-ink-3 leading-relaxed max-w-[16rem]">
            {taglineBefore.trimEnd()}{taglineBefore.endsWith(' ') && ' '}
            <a href={localBuyproxyUrl(lang, '/', 'footer')} target="_blank" rel="noopener" className="text-ink-2 hover:text-ink underline underline-offset-2">
              BuyProxy
            </a>
            {taglineAfter}
          </p>
        </div>

        <div>
          <p className="text-[11px] font-mono uppercase tracking-wider text-ink-3 mb-3">{t.footer.tools}</p>
          <ul className="space-y-2">
            {TOOL_SLUGS.map(slug => (
              <li key={slug}>
                <Link href={localPath(lang, `/tools/${slug}`)} className="text-ink-2 hover:text-ink transition-colors">
                  {t.toolLinks[slug]}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-[11px] font-mono uppercase tracking-wider text-ink-3 mb-3">{t.footer.proxies}</p>
          <ul className="space-y-2">
            {products.map(p => (
              <li key={p.key}>
                <a
                  href={localBuyproxyUrl(lang, p.path, 'footer')}
                  target="_blank"
                  rel="noopener"
                  className="text-ink-2 hover:text-ink transition-colors"
                >
                  {p.name} <span className="text-ink-3">· {p.price}{p.unit}</span>
                </a>
              </li>
            ))}
            <li>
              <a href={localBuyproxyUrl(lang, '/pricing', 'footer')} target="_blank" rel="noopener" className="text-ink-2 hover:text-ink transition-colors">
                {t.footer.allPricing}
              </a>
            </li>
          </ul>
        </div>

        <div>
          <p className="text-[11px] font-mono uppercase tracking-wider text-ink-3 mb-3">{t.footer.resources}</p>
          <ul className="space-y-2">
            <li>
              <Link href={localPath(lang, '/blog')} className="text-ink-2 hover:text-ink transition-colors">{t.footer.blog}</Link>
            </li>
            <li>
              <a href={EXTENSION_URL} target="_blank" rel="noopener" className="text-ink-2 hover:text-ink transition-colors">
                {t.footer.extension}
              </a>
            </li>
            <li>
              <a href={GITHUB_URL} target="_blank" rel="noopener" className="text-ink-2 hover:text-ink transition-colors">
                {t.footer.openSource}
              </a>
            </li>
            <li>
              <a href={localBuyproxyUrl(lang, '/privacy', 'footer')} target="_blank" rel="noopener" className="text-ink-2 hover:text-ink transition-colors">
                {t.footer.privacy}
              </a>
            </li>
            <li>
              <a href={localBuyproxyUrl(lang, '/legal/terms', 'footer')} target="_blank" rel="noopener" className="text-ink-2 hover:text-ink transition-colors">
                {t.footer.terms}
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-line">
        <p className="max-w-5xl mx-auto px-4 md:px-6 py-5 text-xs text-ink-3">
          &copy; {new Date().getFullYear()} BuyProxy — {t.footer.copyright}
        </p>
        <LanguageMenu lang={lang} label={t.language} home={languagesToHome} inFooter />
      </div>
    </footer>
  )
}
