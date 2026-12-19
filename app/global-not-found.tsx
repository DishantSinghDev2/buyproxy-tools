import type { Metadata } from 'next'
import { metadata as siteMetadata } from './(en)/layout'
import SiteFooter from './components/SiteFooter'
import SiteHeader from './components/SiteHeader'
import { fontClasses } from './fonts'
import './globals.css'
import { THEME_SCRIPT } from './lib/theme-script'

/**
 * The 404 page. With one root layout for English and one for the other languages, Next has no single layout to render
 * its default 404 in, so this file supplies the page: the same message, in the English header and footer.
 */
export const metadata: Metadata = { ...siteMetadata, title: '404: This page could not be found.' }

export default function GlobalNotFound() {
  return (
    <html lang="en" className={`${fontClasses} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col font-sans">
        <SiteHeader languagesToHome />
        <main className="flex-1 min-h-[70vh] flex items-center justify-center text-ink">
          <h1 className="text-2xl font-medium pe-6 me-5 border-e border-line-strong leading-[49px]">404</h1>
          <h2 className="text-sm">This page could not be found.</h2>
        </main>
        <SiteFooter languagesToHome />
      </body>
    </html>
  )
}
