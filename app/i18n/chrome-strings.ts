/** Header, footer and language-menu text. The English pages use these defaults. */
export const CHROME = {
  homeLabel: 'BuyProxy Tools home',
  nav: { proxyTester: 'Proxy Tester', myIp: 'My IP', blog: 'Blog', pricing: 'Pricing', getProxies: 'Get Proxies' },
  theme: { label: 'Switch between light and dark theme', title: 'Switch light / dark theme' },
  language: 'Language',
  footer: {
    tagline: 'Free, server-side proxy and network tools by {brand}. No sign-up required.',
    tools: 'Tools',
    proxies: 'Proxies',
    resources: 'Resources',
    allPricing: 'All pricing',
    blog: 'Blog',
    extension: 'Browser Extension',
    openSource: 'Open Source',
    privacy: 'Privacy',
    terms: 'Terms',
    copyright: 'Free proxy tools, no sign-up required.',
  },
  toolLinks: {
    'proxy-tester': 'Proxy Tester',
    'my-ip': 'What Is My IP',
    'dns-leak': 'DNS Leak Test',
    'ip-lookup': 'IP Lookup',
    'headers': 'HTTP Headers',
    'user-agent': 'User Agent',
    'port-scanner': 'Port Scanner',
    'speed-test': 'Speed Test',
    'socks5-generator': 'SOCKS5 Generator',
    'blacklist-checker': 'Blacklist Checker',
    'browser-fingerprint': 'Browser Fingerprint',
    'bandwidth-calculator': 'Bandwidth Calculator',
    'dns-lookup': 'DNS Lookup',
    'proxy-format-converter': 'Proxy Format Converter',
    'subnet-calculator': 'Subnet Calculator',
  },
}

export type ChromeStrings = typeof CHROME
export type ToolSlug = keyof ChromeStrings['toolLinks']

/** Footer order. */
export const TOOL_SLUGS = Object.keys(CHROME.toolLinks) as ToolSlug[]

/** The tools added in January 2027. Their page text, in every language, is in content/<lang>/tools-more.json. */
export const NEW_TOOL_SLUGS = [
  'socks5-generator', 'blacklist-checker', 'browser-fingerprint', 'bandwidth-calculator', 'dns-lookup',
  'proxy-format-converter', 'subnet-calculator',
] as const satisfies readonly ToolSlug[]
export type NewToolSlug = (typeof NEW_TOOL_SLUGS)[number]

/** Their icons on the home page cards. */
export const NEW_TOOL_ICONS: Record<NewToolSlug, string> = {
  'socks5-generator': '🔌', 'blacklist-checker': '🚫', 'browser-fingerprint': '🧬', 'bandwidth-calculator': '📊',
  'dns-lookup': '🧭', 'proxy-format-converter': '🔁', 'subnet-calculator': '🧮',
}
export type OldToolSlug = Exclude<ToolSlug, NewToolSlug>
