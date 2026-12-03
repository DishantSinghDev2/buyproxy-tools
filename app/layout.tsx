import type { Metadata } from "next";
import { Instrument_Sans, JetBrains_Mono } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import "./globals.css";
import ThemeToggle from "./components/ThemeToggle";
import { EXTENSION_URL, GITHUB_URL, PER_GB_PRODUCTS, SITE_NAME, SITE_URL, buyproxyUrl } from "./lib/site";

// BuyProxy's fonts: Instrument Sans for text, JetBrains Mono for labels and code.
const instrument = Instrument_Sans({
  variable: "--font-instrument",
  subsets: ["latin"],
  display: "swap",
});

const jet = JetBrains_Mono({
  variable: "--font-jet",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: SITE_NAME, template: `%s | ${SITE_NAME}` },
  description:
    "Free proxy tools by BuyProxy: proxy tester, IP checker, DNS leak test and more. Residential proxies from $0.99/GB.",
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
  openGraph: { siteName: SITE_NAME, type: "website" },
  twitter: { card: "summary", site: "@buyproxyorg" },
};

/*
 * Runs before the page paints: applies a light/dark pick saved by ThemeToggle, so a visitor who chose a theme that
 * differs from their system never sees a flash of the other one. With no pick, globals.css follows the system.
 */
const THEME_SCRIPT = `try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;

const TOOL_LINKS = [
  { href: "/tools/proxy-tester", label: "Proxy Tester" },
  { href: "/tools/my-ip", label: "What Is My IP" },
  { href: "/tools/dns-leak", label: "DNS Leak Test" },
  { href: "/tools/ip-lookup", label: "IP Lookup" },
  { href: "/tools/headers", label: "HTTP Headers" },
  { href: "/tools/user-agent", label: "User Agent" },
  { href: "/tools/port-scanner", label: "Port Scanner" },
  { href: "/tools/speed-test", label: "Speed Test" },
];

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${instrument.variable} ${jet.variable} h-full antialiased`}
      // The inline script sets data-theme before React hydrates, so the attribute can differ from the server HTML.
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col font-sans">
        <header className="sticky top-0 z-50 w-full border-b border-line bg-background/85 backdrop-blur-md">
          <div className="max-w-5xl mx-auto px-4 md:px-6 h-14 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2 group" aria-label="BuyProxy Tools home">
              <Image src="/logo.png" alt="" width={26} height={26} priority className="dark:hidden" />
              <Image src="/logo-on-dark.png" alt="" width={26} height={26} priority className="hidden dark:block" />
              <span className="text-[15px] font-semibold text-ink tracking-tight">BuyProxy</span>
              <span className="tag text-[10px] font-mono px-1.5 py-0.5 rounded">tools</span>
            </Link>
            <nav className="flex items-center gap-4">
              <Link
                href="/tools/proxy-tester"
                className="text-sm text-ink-2 hover:text-ink transition-colors font-medium hidden sm:block"
              >
                Proxy Tester
              </Link>
              <Link
                href="/tools/my-ip"
                className="text-sm text-ink-2 hover:text-ink transition-colors font-medium hidden md:block"
              >
                My IP
              </Link>
              <Link
                href="/blog"
                className="text-sm text-ink-2 hover:text-ink transition-colors font-medium hidden sm:block"
              >
                Blog
              </Link>
              <a
                href={buyproxyUrl("/pricing", "header")}
                target="_blank"
                rel="noopener"
                className="text-sm text-ink-2 hover:text-ink transition-colors font-medium hidden md:block"
              >
                Pricing
              </a>
              <ThemeToggle />
              <a
                href={buyproxyUrl("/residential-proxies", "header")}
                target="_blank"
                rel="noopener"
                className="btn-primary text-sm px-3.5 py-1.5 rounded-lg font-semibold"
              >
                Get Proxies
              </a>
            </nav>
          </div>
        </header>

        {children}

        <footer className="border-t border-line bg-muted mt-auto">
          <div className="max-w-5xl mx-auto px-4 md:px-6 py-12 grid grid-cols-2 md:grid-cols-4 gap-8 text-sm">
            <div className="col-span-2 md:col-span-1">
              <Link href="/" className="flex items-center gap-2 mb-3">
                <Image src="/logo.png" alt="" width={24} height={24} className="dark:hidden" />
                <Image src="/logo-on-dark.png" alt="" width={24} height={24} className="hidden dark:block" />
                <span className="font-semibold text-ink">BuyProxy Tools</span>
              </Link>
              <p className="text-xs text-ink-3 leading-relaxed max-w-[16rem]">
                Free, server-side proxy and network tools by{" "}
                <a href={buyproxyUrl("/", "footer")} target="_blank" rel="noopener" className="text-ink-2 hover:text-ink underline underline-offset-2">
                  BuyProxy
                </a>
                . No sign-up required.
              </p>
            </div>

            <div>
              <p className="text-[11px] font-mono uppercase tracking-wider text-ink-3 mb-3">Tools</p>
              <ul className="space-y-2">
                {TOOL_LINKS.map(t => (
                  <li key={t.href}>
                    <Link href={t.href} className="text-ink-2 hover:text-ink transition-colors">
                      {t.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="text-[11px] font-mono uppercase tracking-wider text-ink-3 mb-3">Proxies</p>
              <ul className="space-y-2">
                {PER_GB_PRODUCTS.map(p => (
                  <li key={p.key}>
                    <a
                      href={buyproxyUrl(p.path, "footer")}
                      target="_blank"
                      rel="noopener"
                      className="text-ink-2 hover:text-ink transition-colors"
                    >
                      {p.name} <span className="text-ink-3">· {p.price}{p.unit}</span>
                    </a>
                  </li>
                ))}
                <li>
                  <a href={buyproxyUrl("/pricing", "footer")} target="_blank" rel="noopener" className="text-ink-2 hover:text-ink transition-colors">
                    All pricing
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-[11px] font-mono uppercase tracking-wider text-ink-3 mb-3">Resources</p>
              <ul className="space-y-2">
                <li>
                  <Link href="/blog" className="text-ink-2 hover:text-ink transition-colors">Blog</Link>
                </li>
                <li>
                  <a href={EXTENSION_URL} target="_blank" rel="noopener" className="text-ink-2 hover:text-ink transition-colors">
                    Browser Extension
                  </a>
                </li>
                <li>
                  <a href={GITHUB_URL} target="_blank" rel="noopener" className="text-ink-2 hover:text-ink transition-colors">
                    Open Source
                  </a>
                </li>
                <li>
                  <a href={buyproxyUrl("/privacy", "footer")} target="_blank" rel="noopener" className="text-ink-2 hover:text-ink transition-colors">
                    Privacy
                  </a>
                </li>
                <li>
                  <a href={buyproxyUrl("/legal/terms", "footer")} target="_blank" rel="noopener" className="text-ink-2 hover:text-ink transition-colors">
                    Terms
                  </a>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-line">
            <p className="max-w-5xl mx-auto px-4 md:px-6 py-5 text-xs text-ink-3">
              &copy; {new Date().getFullYear()} BuyProxy — Free proxy tools, no sign-up required.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
