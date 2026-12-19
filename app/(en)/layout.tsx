import type { Metadata } from "next";
import SiteFooter from "../components/SiteFooter";
import SiteHeader from "../components/SiteHeader";
import { fontClasses } from "../fonts";
import "../globals.css";
import { SITE_NAME, SITE_URL } from "../lib/site";
import { THEME_SCRIPT } from "../lib/theme-script";

export const metadata: Metadata = {
  title: { default: SITE_NAME, template: `%s | ${SITE_NAME}` },
  description:
    "Free proxy tools by BuyProxy: proxy tester, IP checker, DNS leak test and more. Residential proxies from $0.99/GB.",
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
  openGraph: { siteName: SITE_NAME, type: "website" },
  twitter: { card: "summary", site: "@buyproxyorg" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${fontClasses} h-full antialiased`}
      // The inline script sets data-theme before React hydrates, so the attribute can differ from the server HTML.
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col font-sans">
        <SiteHeader />

        {children}

        <SiteFooter />
      </body>
    </html>
  );
}
