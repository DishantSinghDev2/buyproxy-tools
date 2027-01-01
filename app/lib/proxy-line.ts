/**
 * Reading and writing proxy lines in the formats providers and tools use. Shared by the proxy format converter and
 * the SOCKS5 config generator. Pure functions, no network access: everything runs in the visitor's browser.
 */

export interface ProxyEntry {
  /** Lower-case scheme when the line gave one (http, https, socks5, socks5h, socks4). */
  scheme?: string
  /** A hostname, an IPv4 address, or an IPv6 address without brackets. */
  host: string
  port: number
  username?: string
  password?: string
}

export type LineProblem = 'noPort' | 'bad'

export interface ParsedLine {
  entry?: ProxyEntry
  /** Could also be read as user:pass:host:port; we chose host:port:user:pass. */
  ambiguous?: boolean
  problem?: LineProblem
}

const IPV4 = /^(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}$/
const HOSTNAME = /^(?=.{1,253}\.?$)(?:[a-z0-9_](?:[a-z0-9_-]{0,61}[a-z0-9_])?\.)+[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.?$/i

export function isPort(value: string): boolean {
  return /^\d{1,5}$/.test(value) && +value >= 1 && +value <= 65535
}

function isIpv6(value: string): boolean {
  return value.includes(':') && /^[0-9a-f:.]+$/i.test(value) && (value.match(/::/g) ?? []).length <= 1
}

/** Looks like a host: an IPv4 address, a dotted name, localhost, or an IPv6 address. */
export function isHostLike(value: string): boolean {
  return IPV4.test(value) || HOSTNAME.test(value) || /^localhost$/i.test(value) || isIpv6(value)
}

function decode(value: string): string {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

/** "host:port" or "[v6]:port" → host and port, or null. */
function splitHostPort(value: string): { host: string; port: number } | null {
  const v6 = value.match(/^\[([0-9a-f:.]+)\]:(\d+)$/i)
  if (v6) return isIpv6(v6[1]) && isPort(v6[2]) ? { host: v6[1].toLowerCase(), port: +v6[2] } : null
  const i = value.lastIndexOf(':')
  if (i <= 0) return null
  const host = value.slice(0, i)
  const port = value.slice(i + 1)
  if (!isPort(port) || host.includes(':') || !host) return null
  return { host, port: +port }
}

function login(userinfo: string): Pick<ProxyEntry, 'username' | 'password'> {
  if (!userinfo) return {}
  const i = userinfo.indexOf(':')
  return i < 0 ? { username: userinfo } : { username: userinfo.slice(0, i), password: userinfo.slice(i + 1) }
}

/** One line of a proxy list, in any of the common formats. Returns null for blank lines and comments. */
export function parseProxyLine(raw: string): ParsedLine | null {
  const line = raw.trim()
  if (!line || line.startsWith('#') || line.startsWith('//')) return null

  // scheme://[user:pass@]host:port[/]
  const url = line.match(/^([a-z][a-z0-9+.-]*):\/\/([^/?#]*)\/?$/i)
  if (url) {
    const rest = url[2]
    const at = rest.lastIndexOf('@')
    const hp = splitHostPort(at >= 0 ? rest.slice(at + 1) : rest)
    if (!hp) return { problem: 'noPort' }
    const creds = login(at >= 0 ? rest.slice(0, at) : '')
    return {
      entry: {
        scheme: url[1].toLowerCase(), ...hp,
        ...(creds.username !== undefined && { username: decode(creds.username) }),
        ...(creds.password !== undefined && { password: decode(creds.password) }),
      },
    }
  }

  // [v6]:port[:user:pass]
  const v6 = line.match(/^\[([0-9a-f:.]+)\]:(\d+)(?::([^:]*)(?::(.*))?)?$/i)
  if (v6) {
    if (!isIpv6(v6[1]) || !isPort(v6[2])) return { problem: 'bad' }
    return { entry: { host: v6[1].toLowerCase(), port: +v6[2], ...(v6[3] !== undefined && { username: v6[3] }), ...(v6[4] !== undefined && { password: v6[4] }) } }
  }

  // user:pass@host:port, or host:port@user:pass
  if (line.includes('@')) {
    const last = line.lastIndexOf('@')
    const hp = splitHostPort(line.slice(last + 1))
    if (hp) return { entry: { ...hp, ...login(line.slice(0, last)) } }
    const first = line.indexOf('@')
    const hp2 = splitHostPort(line.slice(0, first))
    if (hp2) return { entry: { ...hp2, ...login(line.slice(first + 1)) } }
    // Neither side is host:port, so the @ is part of a password in a colon-separated line (host:port:user:p@ss).
  }

  // host port user pass, separated by spaces, tabs, commas, semicolons or pipes (CSV rows included)
  let parts = line.split(':')
  if (parts.length === 1) {
    parts = line.split(/\s*[,;|\t]\s*|\s+/).filter(Boolean)
    if (parts.length >= 1 && /^(host|ip|proxy|server|address)$/i.test(parts[0])) return null // CSV header
  }

  if (parts.length === 1) return { problem: 'noPort' }
  const [a, b, c, d] = parts
  if (parts.length === 2) return isPort(b) && a ? { entry: { host: a, port: +b } } : { problem: 'noPort' }
  if (parts.length === 3) {
    if (isPort(b)) return { entry: { host: a, port: +b, username: c }, ambiguous: true }
    return { problem: 'noPort' }
  }

  const hostFirst = isPort(b) && isHostLike(a)
  // user:pass:host:port keeps any ':' of the password in the middle.
  const lastPort = parts[parts.length - 1]
  const lastHost = parts[parts.length - 2]
  const hostLast = isPort(lastPort) && isHostLike(lastHost)
  if (hostFirst && (!hostLast || parts.length > 4)) {
    return { entry: { host: a, port: +b, username: c, password: parts.slice(3).join(':') } }
  }
  if (hostLast && !hostFirst) {
    return { entry: { host: lastHost, port: +lastPort, username: a, password: parts.slice(1, -2).join(':') } }
  }
  if (hostFirst && hostLast) {
    return { entry: { host: a, port: +b, username: c, password: d }, ambiguous: true }
  }
  // Neither side looks like a host (e.g. a single-label proxy name): go by where the port is.
  if (isPort(b)) return { entry: { host: a, port: +b, username: c, password: parts.slice(3).join(':') }, ambiguous: true }
  if (isPort(lastPort)) return { entry: { host: lastHost, port: +lastPort, username: a, password: parts.slice(1, -2).join(':') }, ambiguous: true }
  return { problem: 'noPort' }
}

export type OutputFormat = 'host:port:user:pass' | 'user:pass@host:port' | 'user:pass:host:port' | 'host:port@user:pass' | 'url' | 'host:port' | 'csv' | 'json'

export const OUTPUT_FORMATS: OutputFormat[] = [
  'host:port:user:pass', 'user:pass@host:port', 'user:pass:host:port', 'host:port@user:pass', 'url', 'host:port', 'csv', 'json',
]

/** The host as it must be written next to a port: IPv6 in brackets. */
export function hostWithPort(entry: Pick<ProxyEntry, 'host' | 'port'>): string {
  return `${entry.host.includes(':') ? `[${entry.host}]` : entry.host}:${entry.port}`
}

/** user:pass for a URL, percent-encoded so @ : / # ? % in a login can't break it. */
export function urlLogin(entry: ProxyEntry): string {
  if (entry.username === undefined) return ''
  const user = encodeURIComponent(entry.username)
  return entry.password === undefined ? `${user}@` : `${user}:${encodeURIComponent(entry.password)}@`
}

export function proxyUrl(entry: ProxyEntry, scheme: string): string {
  return `${scheme}://${urlLogin(entry)}${hostWithPort(entry)}`
}

function csvCell(value: string): string {
  return /[",\n\r]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value
}

export interface FormatResult {
  text: string
  /** Lines whose password holds a ':' the chosen colon-separated format can't represent. */
  colonLines: number[]
}

/** Writes entries in one format. `scheme` is used for URLs; 'keep' uses each line's own scheme, or http. */
export function formatProxies(entries: ProxyEntry[], format: OutputFormat, scheme = 'keep'): FormatResult {
  const colonLines: number[] = []
  const schemeOf = (e: ProxyEntry) => (scheme === 'keep' ? e.scheme ?? 'http' : scheme)
  if (format === 'json') {
    const rows = entries.map(e => ({
      ...(scheme !== 'keep' || e.scheme ? { protocol: schemeOf(e) } : {}),
      host: e.host, port: e.port,
      ...(e.username !== undefined && { username: e.username }),
      ...(e.password !== undefined && { password: e.password }),
    }))
    return { text: JSON.stringify(rows, null, 2), colonLines }
  }
  if (format === 'csv') {
    const withScheme = scheme !== 'keep' || entries.some(e => e.scheme)
    const head = withScheme ? 'protocol,host,port,username,password' : 'host,port,username,password'
    const rows = entries.map(e => [...(withScheme ? [schemeOf(e)] : []), e.host, String(e.port), e.username ?? '', e.password ?? ''].map(csvCell).join(','))
    return { text: [head, ...rows].join('\n'), colonLines }
  }
  const lines = entries.map((e, i) => {
    const hp = hostWithPort(e)
    if (format === 'url') return proxyUrl(e, schemeOf(e))
    if (format === 'host:port' || e.username === undefined) return hp
    const user = e.username
    const pass = e.password ?? ''
    if (format === 'user:pass@host:port') return `${user}:${pass}@${hp}`
    if (format === 'host:port@user:pass') return `${hp}@${user}:${pass}`
    if (pass.includes(':') || user.includes(':')) colonLines.push(i)
    return format === 'host:port:user:pass' ? `${hp}:${user}:${pass}` : `${user}:${pass}:${hp}`
  })
  return { text: lines.join('\n'), colonLines }
}

/** A stable key for spotting the same proxy written in two formats. */
export function proxyKey(e: ProxyEntry): string {
  return JSON.stringify([e.scheme ?? '', e.host.toLowerCase(), e.port, e.username ?? '', e.password ?? ''])
}
