/**
 * The interface text of each tool, in English. The tool components use these as their defaults, so the English pages
 * pass nothing; the /<lang>/ pages pass the same shape from content/<lang>/ui.json. `{name}` marks a filled-in value.
 */

export const MY_IP = {
  detecting: 'Detecting your IP…',
  heading: 'Your Public IP Address',
  copy: 'Copy IP',
  badges: {
    proxy: 'Proxy/VPN', notProxy: 'Not Proxy/VPN',
    hosting: 'Hosting', notHosting: 'Not Hosting',
    mobile: 'Mobile', notMobile: 'Not Mobile',
  },
  fields: {
    country: 'Country', region: 'Region', city: 'City', postalCode: 'Postal Code', coordinates: 'Coordinates',
    timezone: 'Timezone', isp: 'ISP', organization: 'Organization', asNumber: 'AS Number', asName: 'AS Name',
  },
  failed: 'Couldn’t reach the IP service. Press Refresh to try again.',
  checking: 'Checking…',
  refresh: 'Refresh',
}

export const IP_LOOKUP = {
  placeholder: 'Enter IP address or domain — e.g. 1.1.1.1',
  button: 'Lookup',
  examples: 'Try:',
  failed: 'Lookup failed',
  query: 'Query: {query}',
  badges: { proxy: 'Proxy/VPN', hosting: 'Hosting', mobile: 'Mobile' },
  fields: {
    host: 'IP / Host', country: 'Country', region: 'Region', city: 'City', postalCode: 'Postal Code',
    coordinates: 'Coordinates', timezone: 'Timezone', isp: 'ISP', organization: 'Organization',
    asNumber: 'AS Number', asName: 'AS Name',
  },
}

export const DNS_LEAK = {
  status: {
    secure: { label: 'No Leaks Detected', desc: 'Your DNS and WebRTC appear consistent. No IP leak detected.' },
    warning: { label: 'VPN/Proxy Detected', desc: 'Your IP is flagged as a proxy or hosting provider. DNS consistency looks OK.' },
    leak: { label: 'Potential Leak', desc: 'Your WebRTC public IP differs from your HTTP IP. This may expose your real IP.' },
    loading: { label: 'Checking…', desc: 'Running DNS and WebRTC checks…' },
  },
  rerun: 'Re-run',
  httpIp: 'HTTP Visible IP',
  webrtcIps: 'WebRTC IPs',
  noneDetected: 'None detected (WebRTC may be disabled)',
  different: 'Different IP!',
  matches: 'Matches',
  local: 'local',
  doh: 'DNS-over-HTTPS Resolution (example.com)',
  failed: 'Failed',
  dohNote: "These are server-side DNS lookups, not your browser's DNS resolver.",
}

export const HEADERS = {
  total: 'Total Headers',
  proxyHeaders: 'Proxy Headers',
  visibleIp: 'Visible IP',
  foundOne: '{n} proxy-related header detected. These may reveal your real IP or proxy usage to destination servers.',
  foundMany: '{n} proxy-related headers detected. These may reveal your real IP or proxy usage to destination servers.',
  clean: 'No proxy headers detected. Your connection appears clean to destination servers.',
  filter: 'Filter headers…',
  header: 'Header',
  value: 'Value',
  proxyHeader: 'Proxy header',
  copy: 'Copy value',
  noMatch: 'No headers match',
}

export const USER_AGENT = {
  yours: 'Your User Agent String',
  copy: 'Copy',
  copied: 'Copied',
  empty: '(empty)',
  parsedTab: 'Parsed Info',
  rawTab: 'Raw Headers',
  browser: 'Browser',
  version: 'Version',
  engine: 'Engine',
  os: 'OS',
  device: 'Device',
  botCrawler: 'Bot / Crawler',
  bot: 'Bot',
  yes: 'Yes',
  no: 'No',
  customHeading: 'Parse a Custom User Agent',
  customPlaceholder: 'Paste any user agent string here…',
  parse: 'Parse',
  /** The API's English values. */
  values: { 'Unknown': 'Unknown', 'Desktop': 'Desktop', 'Mobile': 'Mobile', 'Tablet': 'Tablet', 'Bot / Crawler': 'Bot / Crawler', 'n/a': 'n/a' },
}

export const PORT_SCANNER = {
  host: 'HOST / IP',
  hostPlaceholder: 'example.com or 1.2.3.4',
  timeout: 'TIMEOUT (s)',
  ports: 'PORTS — comma-separated or ranges (max 50)',
  count: '{n}/50 ports',
  presets: 'Presets:',
  presetNames: { 'HTTP/S': 'HTTP/S', 'Proxy': 'Proxy', 'Database': 'Database', 'Remote': 'Remote', 'Mail': 'Mail', 'DNS': 'DNS' },
  scanning: 'Scanning…',
  scan: 'Scan Ports',
  failed: 'Scan failed',
  scanned: 'Scanned {host} · {n} ports',
  openCount: '{n} open',
  closedCount: '{n} closed',
  port: 'Port',
  status: 'Status',
  latency: 'Latency',
  service: 'Service',
  open: 'Open',
  closed: 'Closed',
}

export const SPEED_TEST = {
  ping: 'Ping',
  download: 'Download',
  upload: 'Upload',
  start: 'Start Test',
  testingPing: 'Testing ping…',
  testingDownload: 'Testing download…',
  testingUpload: 'Testing upload…',
  again: 'Test Again',
  stop: 'Stop',
  note: 'Tests run against our server · 5 MB download · 2 MB upload · Results reflect your connection to this server',
  rating: 'Speed Rating',
  excellent: 'Excellent',
  good: 'Good',
  average: 'Average',
  slow: 'Slow',
  fastNote: 'Fast enough for most proxy use cases including streaming and large data transfers.',
  averageNote: 'Suitable for standard proxy use. May struggle with parallel connections or large uploads.',
  slowNote: 'Low throughput — consider upgrading your proxy or checking network congestion.',
}

export const PROXY_TESTER = {
  single: 'single',
  bulk: 'bulk',
  host: 'HOST / IP',
  port: 'PORT',
  protocol: 'PROTOCOL',
  username: 'USERNAME',
  password: 'PASSWORD',
  optional: 'optional',
  timeout: 'TIMEOUT (s)',
  threads: 'THREADS',
  delay: 'DELAY',
  noDelay: 'None',
  test: 'Test Proxy',
  testAll: 'Test All',
  testingNow: 'Testing…',
  stop: 'Stop',
  share: 'Share',
  copied: 'Copied',
  copyLink: 'Copy shareable link',
  listLabel: 'PROXY LIST — one per line: host:port or host:port:user:pass or user:pass@host:port',
  limited: '{n}/100 — limited to 100',
  progress: '{done}/{total} tested',
  aliveCount: '{n} alive',
  deadCount: '{n} dead',
  exportTxt: 'Export TXT',
  exportCsv: 'Export CSV',
  filterAll: 'all',
  filterAlive: 'alive',
  filterDead: 'dead',
  proxy: 'Proxy',
  status: 'Status',
  exitIp: 'Exit IP',
  latency: 'Latency',
  location: 'Location',
  isp: 'ISP',
  anonymity: 'Anonymity',
  testing: 'Testing',
  alive: 'Alive',
  dead: 'Dead',
  elite: 'Elite',
  anonymous: 'Anonymous',
  transparent: 'Transparent',
  unknown: 'Unknown',
  noResults: 'No results yet',
}

export type MyIpStrings = typeof MY_IP
export type IpLookupStrings = typeof IP_LOOKUP
export type DnsLeakStrings = typeof DNS_LEAK
export type HeadersStrings = typeof HEADERS
export type UserAgentStrings = typeof USER_AGENT
export type PortScannerStrings = typeof PORT_SCANNER
export type SpeedTestStrings = typeof SPEED_TEST
export type ProxyTesterStrings = typeof PROXY_TESTER

/** Translations of the API's English error texts, keyed by that text (`{n}` stands for an HTTP status). */
export interface ErrorStrings {
  short: Record<string, string>
  detail: Record<string, string>
}

/** Fills `{name}` placeholders. */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match))
}

/** The translated version of an API error; the original text when there is no translation (always, in English). */
export function localizeError(errors: ErrorStrings | undefined, error?: string, detail?: string) {
  if (!errors || !error) return { error, detail }
  const status = `${error} ${detail ?? ''}`.match(/\b[1-5]\d\d\b/)?.[0] ?? ''
  const key = error.replace(/\b\d{3}\b/, '{n}')
  return {
    error: errors.short[key] ? fill(errors.short[key], { n: status }) : error,
    detail: errors.detail[key] ? fill(errors.detail[key], { n: status }) : detail,
  }
}

/** A country's name in the page's language, from its ISO code. English pages keep the name the API sends. */
export function countryName(lang: string | undefined, code?: string, fallback?: string): string | undefined {
  if (!lang || !code) return fallback
  try {
    return new Intl.DisplayNames([lang], { type: 'region' }).of(code.toUpperCase()) ?? fallback
  } catch {
    return fallback
  }
}
