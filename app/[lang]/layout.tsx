import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import type { CSSProperties } from 'react'
import SiteFooter from '../components/SiteFooter'
import SiteHeader from '../components/SiteHeader'
import { fontClasses } from '../fonts'
import '../globals.css'
import { getDictionary } from '../i18n/content'
import { LOCALES, getLocale } from '../i18n/locales'
import { SITE_NAME, SITE_URL } from '../lib/site'
import { THEME_SCRIPT } from '../lib/theme-script'

/** Root layout of the localized site. The English pages have their own in app/(en). */

// Only the published languages exist; any other first segment is a 404.
export const dynamicParams = false

export function generateStaticParams() {
  return LOCALES.map(l => ({ lang: l.code }))
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params
  if (!getLocale(lang)) return {}
  return {
    title: { default: SITE_NAME, template: `%s | ${SITE_NAME}` },
    description: getDictionary(lang).siteDescription,
    metadataBase: new URL(SITE_URL),
    applicationName: SITE_NAME,
    openGraph: { siteName: SITE_NAME, type: 'website' },
    twitter: { card: 'summary', site: '@buyproxyorg' },
  }
}

export default async function LocalizedLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params
  const locale = getLocale(lang)
  if (!locale) notFound()
  const t = getDictionary(lang)

  return (
    <html
      lang={locale.htmlLang ?? locale.code}
      dir={locale.dir}
      className={`${fontClasses} h-full antialiased`}
      style={locale.systemFont ? ({ '--font-instrument': 'system-ui' } as CSSProperties) : undefined}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col font-sans">
        <SiteHeader lang={lang} t={t.chrome} />

        {children}

        <SiteFooter lang={lang} t={t.chrome} productText={t.products} />
      </body>
    </html>
  )
}
