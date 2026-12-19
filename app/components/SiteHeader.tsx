import Image from 'next/image'
import Link from 'next/link'
import { CHROME, type ChromeStrings } from '../i18n/chrome-strings'
import { localPath } from '../i18n/locales'
import { localBuyproxyUrl } from '../i18n/products'
import LanguageMenu from './LanguageMenu'
import ThemeToggle from './ThemeToggle'

/** Site header. With no `lang` it is the English one. */
export default function SiteHeader({ lang, t = CHROME, languagesToHome }: { lang?: string; t?: ChromeStrings; languagesToHome?: boolean }) {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-line bg-background/85 backdrop-blur-md">
      <div className="max-w-5xl mx-auto px-4 md:px-6 h-14 flex items-center justify-between">
        <Link href={localPath(lang, '/')} className="flex items-center gap-2 group" aria-label={t.homeLabel}>
          <Image src="/logo.png" alt="" width={26} height={26} priority className="dark:hidden" />
          <Image src="/logo-on-dark.png" alt="" width={26} height={26} priority className="hidden dark:block" />
          <span className="text-[15px] font-semibold text-ink tracking-tight">BuyProxy</span>
          <span className="tag text-[10px] font-mono px-1.5 py-0.5 rounded">tools</span>
        </Link>
        <nav className="flex items-center gap-4">
          <Link
            href={localPath(lang, '/tools/proxy-tester')}
            className="text-sm text-ink-2 hover:text-ink transition-colors font-medium hidden sm:block"
          >
            {t.nav.proxyTester}
          </Link>
          <Link
            href={localPath(lang, '/tools/my-ip')}
            className="text-sm text-ink-2 hover:text-ink transition-colors font-medium hidden md:block"
          >
            {t.nav.myIp}
          </Link>
          <Link
            href={localPath(lang, '/blog')}
            className="text-sm text-ink-2 hover:text-ink transition-colors font-medium hidden sm:block"
          >
            {t.nav.blog}
          </Link>
          <a
            href={localBuyproxyUrl(lang, '/pricing', 'header')}
            target="_blank"
            rel="noopener"
            className="text-sm text-ink-2 hover:text-ink transition-colors font-medium hidden md:block"
          >
            {t.nav.pricing}
          </a>
          <LanguageMenu lang={lang} label={t.language} home={languagesToHome} />
          <ThemeToggle label={t.theme.label} title={t.theme.title} />
          <a
            href={localBuyproxyUrl(lang, '/residential-proxies', 'header')}
            target="_blank"
            rel="noopener"
            className={`btn-primary text-sm px-3.5 py-1.5 rounded-lg font-semibold${lang ? ' whitespace-nowrap max-sm:text-xs max-sm:px-2.5 max-sm:py-2' : ''}`}
          >
            {t.nav.getProxies}
          </a>
        </nav>
      </div>
    </header>
  )
}
