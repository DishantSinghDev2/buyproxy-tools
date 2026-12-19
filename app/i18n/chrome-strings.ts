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
  },
}

export type ChromeStrings = typeof CHROME
export type ToolSlug = keyof ChromeStrings['toolLinks']

/** Footer order. */
export const TOOL_SLUGS = Object.keys(CHROME.toolLinks) as ToolSlug[]
