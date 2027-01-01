/** Record types the DNS lookup asks for, and how their answers are tidied for display and comparison. */

export const RECORD_TYPES = ['A', 'AAAA', 'CNAME', 'MX', 'NS', 'TXT', 'SOA', 'CAA', 'HTTPS'] as const
export type RecordType = (typeof RECORD_TYPES)[number] | 'PTR'

export const TYPE_NUMBERS: Record<RecordType, number> = {
  A: 1, NS: 2, CNAME: 5, SOA: 6, PTR: 12, MX: 15, TXT: 16, AAAA: 28, HTTPS: 65, CAA: 257,
}

export type ResolverId = 'cloudflare' | 'google'
export const RESOLVERS: ResolverId[] = ['cloudflare', 'google']

export interface DnsRecord {
  type: RecordType
  name: string
  ttl: number
  value: string
}

export interface ResolverAnswer {
  /** nxdomain: the name doesn't exist; servfail: the resolver got no usable answer; error: it didn't reply. */
  status: 'ok' | 'nxdomain' | 'servfail' | 'error'
  /** The resolver validated the answer with DNSSEC. */
  ad: boolean
  records: DnsRecord[]
}

export interface LookupAnswer {
  name: string
  /** The query was an IP address; `name` is its reverse (PTR) name. */
  ip?: string
  resolvers: Partial<Record<ResolverId, ResolverAnswer>>
  error?: 'invalid' | 'rateLimited' | 'failed'
}

function stripDot(name: string): string {
  return name.length > 1 ? name.replace(/\.$/, '') : name
}

/** Cloudflare sends TXT data as quoted strings ("a" "b"), Google as plain text; both become the joined text. */
function txtValue(data: string): string {
  if (!data.startsWith('"')) return data
  const parts = data.match(/"((?:[^"\\]|\\.)*)"/g)
  return parts ? parts.map(p => p.slice(1, -1).replace(/\\(.)/g, '$1')).join('') : data
}

/** One answer's data as shown: names without the trailing dot, TXT strings joined. */
export function tidyValue(type: RecordType, data: string): string {
  switch (type) {
    case 'TXT':
      return txtValue(data)
    case 'CNAME':
    case 'NS':
    case 'PTR':
      return stripDot(data).toLowerCase()
    case 'MX': {
      const [pref, host] = data.split(/\s+/)
      return host ? `${pref} ${stripDot(host).toLowerCase()}` : data
    }
    case 'SOA':
      return data.split(/\s+/).map((part, i) => (i < 2 ? stripDot(part) : part)).join(' ')
    default:
      return data
  }
}

export function tidyName(name: string): string {
  return stripDot(name).toLowerCase()
}

/** The reverse-DNS name of an address: 4.4.8.8.in-addr.arpa, or the nibbles of an IPv6 address under ip6.arpa. */
export function reverseName(ip: string, expandedV6?: string): string {
  if (!expandedV6) return `${ip.split('.').reverse().join('.')}.in-addr.arpa`
  return `${expandedV6.replace(/:/g, '').split('').reverse().join('.')}.ip6.arpa`
}

export const DOMAIN = /^(?=.{1,253}$)(?:[a-z0-9_](?:[a-z0-9_-]{0,61}[a-z0-9])?\.)+[a-z0-9-]{2,63}$/i
