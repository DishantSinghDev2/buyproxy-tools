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

export const SOCKS5 = {
  paste: 'Paste a proxy line',
  pastePlaceholder: 'host:port:user:pass, user:pass@host:port or socks5://…',
  pasteHint: 'Any common format. The fields below fill in from it.',
  pasteError: "Couldn't find a host and port in that line.",
  host: 'Host',
  port: 'Port',
  username: 'Username',
  password: 'Password',
  optional: 'optional',
  show: 'Show',
  hide: 'Hide',
  remoteDns: 'Resolve DNS through the proxy (socks5h)',
  remoteDnsHint: "Recommended: the proxy looks up each site's address, so your own DNS server never sees it.",
  example: 'The fields hold an example. Enter your own proxy to get your config.',
  copy: 'Copy',
  copied: 'Copied',
  snippets: {
    url: 'Connection string',
    curl: 'curl',
    python: 'Python (requests)',
    node: 'Node.js',
    go: 'Go (net/http)',
    git: 'Git',
    proxychains: 'proxychains',
    env: 'Shell environment',
  },
  proxychainsHost: 'proxychains only accepts an IP address in this line. Replace {host} with its IP address, for example from the DNS Lookup tool.',
  proxychainsSpace: "proxychains can't read a username or password that contains spaces.",
  goNote: 'Go sends the hostname to the proxy with socks5:// too, so DNS is resolved at the proxy either way.',
  private: 'Built in your browser. Nothing you type here is sent anywhere.',
}

export const BLACKLIST = {
  placeholder: 'IPv4 address or hostname, e.g. 203.0.113.7',
  button: 'Check',
  useMyIp: 'Check my IP',
  checking: 'Checking {count} blocklists…',
  resolved: '{host} resolves to {ip}',
  summaryClean: 'Not listed on any of the {count} blocklists that answered',
  summaryListed: 'Listed on {listed} of {count} blocklists',
  summaryUnknown: 'Lists that could not be checked: {count}',
  status: {
    listed: 'Listed',
    clean: 'Not listed',
    unknown: "Couldn't check",
  },
  columns: {
    list: 'Blocklist',
    lists: 'What it lists',
    result: 'Result',
  },
  categories: {
    spam: 'Spam sources',
    attacks: 'Attacks and brute force',
    infected: 'Infected devices and open proxies',
    ranges: 'Networks with many listed IPs',
    tor: 'Tor exit nodes',
  },
  spamhaus: {
    sbl: 'SBL: spam source',
    css: 'CSS: low-reputation mail sender',
    xbl: 'XBL: infected or exploited device',
    pbl: "PBL: end-user range that shouldn't send mail directly",
    drop: 'DROP: hijacked or criminal network',
  },
  spamhausRefused: 'Spamhaus refuses queries from cloud servers.',
  open: 'Look up on the list’s site',
  again: 'Check again',
  errors: {
    invalid: 'Enter a public IPv4 address or a hostname.',
    ipv6: 'These blocklists cover IPv4 only. Enter an IPv4 address.',
    notFound: 'That hostname has no IPv4 address.',
    private: 'Private and reserved addresses are never on public blocklists.',
    rateLimited: 'Too many checks from your address. Wait a minute and try again.',
    failed: 'The check failed. Try again.',
  },
}

export const FINGERPRINT = {
  running: 'Reading your browser…',
  summaryOk: 'Your browser looks consistent with your IP address',
  summaryWarn: 'Unusual for your IP address: {count}',
  summaryBad: 'Clear mismatches a website can see: {count}',
  ipLine: 'IP address {ip} · {place}',
  noGeo: 'Location unknown',
  again: 'Run again',
  checks: {
    timezone: 'Time zone',
    languages: 'Languages',
    webrtc: 'WebRTC',
    clientHints: 'User agent and client hints',
    os: 'Operating system',
    automation: 'Automation flag',
    gpu: 'Graphics renderer',
    screen: 'Screen and window',
  },
  results: {
    tzMatch: 'Browser: {browser} · IP location: {ip}',
    tzOffset: 'Browser: {browser} · IP location: {ip} (same clock time)',
    tzMismatch: 'Browser: {browser} · IP location: {ip} — a different clock time',
    tzUnknown: 'Browser: {browser} · the IP location has no time zone',
    langMatch: '{langs} — fits {country}',
    langOther: '{langs} — unusual for {country}, though not proof of anything',
    langUnknown: '{langs}',
    rtcNone: 'No address exposed — WebRTC is off or blocked',
    rtcSame: 'Shows {ips} — the same address this page sees',
    rtcLocal: 'Shows only local addresses ({ips})',
    rtcLeak: 'Shows {ips} — a different address from the one this page sees',
    chMatch: 'Client hints agree with the user agent ({brand} {version})',
    chMismatch: 'The user agent says {ua}, client hints say {ch}',
    chMissing: 'This browser sends no client hints',
    chSpoofed: 'The user agent says {ua}, but the browser has Chromium-only client hints',
    osMatch: '{os} in both the user agent and the platform',
    osMismatch: 'The user agent says {ua}, the platform says {platform}',
    webdriverOn: 'navigator.webdriver is true — the browser is driven by automation software',
    webdriverOff: 'navigator.webdriver is false',
    gpuHardware: '{renderer}',
    gpuSoftware: '{renderer} — software rendering, typical of servers and headless browsers',
    gpuHidden: 'The browser hides its graphics card',
    screenOk: 'Screen {screen}, window {window}',
    screenOdd: 'Screen {screen}, window {window} — the window is larger than the screen',
    screenHeadless: 'Screen {screen} — the old default size of headless Chrome',
  },
  moreTitle: 'Everything else your browser tells websites',
  more: {
    userAgent: 'User agent',
    platform: 'Platform',
    cores: 'CPU cores',
    memory: 'Device memory',
    touch: 'Touch points',
    colorDepth: 'Color depth',
    pixelRatio: 'Pixel ratio',
    cookies: 'Cookies',
    doNotTrack: 'Do Not Track',
    gpc: 'Global Privacy Control',
    canvas: 'Canvas fingerprint',
    fonts: 'Installed fonts detected',
  },
  on: 'On',
  off: 'Off',
  notSent: 'Not sent',
  memoryValue: '{n} GB or more',
  private: 'The checks run in your browser. Only the IP lookup goes through our server, and nothing is stored.',
}

export const BANDWIDTH = {
  requests: 'Requests',
  perDay: 'per day',
  perMonth: 'per month',
  size: 'Average transfer per request',
  retries: 'Retried or failed requests',
  presetsLabel: 'Typical sizes:',
  presets: {
    api: 'JSON API',
    html: 'HTML page',
    blocked: 'Browser, images blocked',
    full: 'Full browser page',
  },
  results: {
    perRequest: 'Per request, with retries',
    day: 'Per day',
    month: 'Per month (30 days)',
    requestsPerGb: 'Requests per GB',
  },
  costTitle: 'Monthly cost on each BuyProxy plan',
  columns: {
    plan: 'Plan',
    price: 'Price per GB',
    cost: 'Per month',
  },
  units: 'GB here means 1,000 MB, as proxy providers bill it.',
  buy: 'View plan',
}

export const DNS_LOOKUP = {
  placeholder: 'example.com, or an IP address for its PTR name',
  button: 'Look up',
  resolver: 'Resolver',
  resolvers: {
    cloudflare: 'Cloudflare 1.1.1.1',
    google: 'Google 8.8.8.8',
    both: 'Compare both',
  },
  examples: 'Try:',
  columns: {
    type: 'Type',
    name: 'Name',
    ttl: 'TTL',
    value: 'Value',
  },
  noRecords: 'No {type} records',
  dnssecOn: 'DNSSEC: signed and validated',
  dnssecOff: 'DNSSEC: not signed',
  agree: 'Both resolvers return the same records',
  differ: 'The resolvers disagree on: {types}',
  onlyIn: 'Only from {resolver}',
  ttlUnits: {
    s: '{n} s',
    min: '{n} min',
    h: '{n} h',
    d: '{n} d',
  },
  errors: {
    invalid: 'Enter a domain name such as example.com, or an IP address.',
    nxdomain: "This domain doesn't exist (NXDOMAIN).",
    servfail: "The resolver couldn't get an answer (SERVFAIL). The domain's DNS servers may be down or misconfigured.",
    rateLimited: 'Too many lookups from your address. Wait a minute and try again.',
    failed: 'The lookup failed. Try again.',
  },
}

export const FORMAT_CONVERTER = {
  input: 'Your proxies',
  inputPlaceholder: 'One proxy per line, in any format:\n203.0.113.7:8080:user:pass\nuser:pass@203.0.113.8:8080\nsocks5://user:pass@gw.example.com:1080',
  loadExample: 'Load an example',
  clear: 'Clear',
  output: 'Output format',
  formats: {
    'host:port:user:pass': 'host:port:user:pass',
    'user:pass@host:port': 'user:pass@host:port',
    'user:pass:host:port': 'user:pass:host:port',
    'host:port@user:pass': 'host:port@user:pass',
    url: 'URL (scheme://user:pass@host:port)',
    'host:port': 'host:port (no login)',
    csv: 'CSV',
    json: 'JSON',
  },
  scheme: 'Protocol',
  keepScheme: 'As in the input (http if none)',
  dedupe: 'Remove duplicates',
  copy: 'Copy',
  copied: 'Copied',
  download: 'Download',
  result: 'Result',
  stats: {
    proxies: 'Proxies: {n}',
    duplicates: 'duplicates removed: {n}',
    ambiguous: 'Lines that could be read two ways: {n}. We read them as host:port:user:pass.',
    skipped: 'Lines skipped: {n}',
  },
  problems: {
    noPort: 'no port found',
    bad: "couldn't read this line",
  },
  lineProblem: 'Line {line}: {problem}',
  colonWarning: 'Logins with a colon in them: {n}. A colon-separated format can’t hold those — choose a URL or user:pass@host:port instead.',
  empty: 'The converted list appears here.',
  private: 'Converted in your browser. Your list is never uploaded.',
}

export const SUBNET = {
  placeholder: '192.168.1.0/24, 10.0.0.5 255.255.255.0 or 2001:db8::/48',
  examples: 'Try:',
  fields: {
    network: 'Network address',
    broadcast: 'Broadcast address',
    last: 'Last address',
    firstUsable: 'First usable',
    lastUsable: 'Last usable',
    total: 'Total addresses',
    usable: 'Usable hosts',
    mask: 'Subnet mask',
    wildcard: 'Wildcard mask',
    binary: 'Binary mask',
    prefix: 'Prefix length',
    type: 'Address type',
    reverse: 'Reverse DNS zone',
    expanded: 'Expanded form',
  },
  types: {
    private: 'Private (RFC 1918)',
    cgnat: 'Carrier-grade NAT (RFC 6598)',
    loopback: 'Loopback',
    linkLocal: 'Link-local',
    documentation: 'Documentation only',
    multicast: 'Multicast',
    reserved: 'Reserved',
    public: 'Public',
    uniqueLocal: 'Unique local (fc00::/7)',
    unspecified: 'Unspecified',
    mapped: 'IPv4-mapped IPv6',
    benchmark: 'Benchmarking (RFC 2544)',
    thisNetwork: '"This network" (0.0.0.0/8)',
  },
  notes: {
    defaulted: 'No prefix given, so this is the /{prefix} that contains the address.',
    hostBits: '{address} is inside this block; the network address is {network}.',
    p31: '/31: both addresses are usable on a point-to-point link (RFC 3021).',
    p32: '/32: a single address.',
  },
  errors: {
    invalid: 'Enter an IPv4 or IPv6 address, with or without a prefix or mask.',
    mask: 'That mask isn’t valid: its 1 bits must be contiguous, as in 255.255.255.0.',
    prefix: 'The prefix is too long for this address family.',
  },
  split: 'Split into',
  splitShowing: 'Showing the first {shown} of {count} subnets',
  splitCount: 'Subnets: {count} · addresses in each: {size}',
  columns: {
    subnet: 'Subnet',
    range: 'Range',
    hosts: 'Usable hosts',
  },
  rangeTitle: 'Range to CIDR',
  rangeStart: 'First address',
  rangeEnd: 'Last address',
  rangeResult: 'CIDR blocks that cover this range exactly: {count}',
  rangeError: 'Enter two addresses of the same family, the first one lower.',
}

export type MyIpStrings = typeof MY_IP
export type IpLookupStrings = typeof IP_LOOKUP
export type DnsLeakStrings = typeof DNS_LEAK
export type HeadersStrings = typeof HEADERS
export type UserAgentStrings = typeof USER_AGENT
export type PortScannerStrings = typeof PORT_SCANNER
export type SpeedTestStrings = typeof SPEED_TEST
export type ProxyTesterStrings = typeof PROXY_TESTER
export type Socks5Strings = typeof SOCKS5
export type BlacklistStrings = typeof BLACKLIST
export type FingerprintStrings = typeof FINGERPRINT
export type BandwidthStrings = typeof BANDWIDTH
export type DnsLookupStrings = typeof DNS_LOOKUP
export type FormatConverterStrings = typeof FORMAT_CONVERTER
export type SubnetStrings = typeof SUBNET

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
