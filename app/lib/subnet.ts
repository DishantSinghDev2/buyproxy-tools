/**
 * IPv4 and IPv6 subnet arithmetic for the subnet calculator, on BigInt so IPv6 works exactly.
 * Pure functions; they run in the visitor's browser.
 */

export type Family = 4 | 6

export interface Ip {
  family: Family
  value: bigint
}

const BITS = { 4: 32, 6: 128 } as const

export function bits(family: Family): number {
  return BITS[family]
}

function parseV4(s: string): bigint | null {
  const m = s.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/)
  if (!m) return null
  let v = 0n
  for (const part of m.slice(1)) {
    if (part.length > 1 && part.startsWith('0')) return null
    const n = Number(part)
    if (n > 255) return null
    v = (v << 8n) | BigInt(n)
  }
  return v
}

function parseV6(input: string): bigint | null {
  let s = input.replace(/%.*$/, '').toLowerCase()
  if (!/^[0-9a-f:.]+$/.test(s) || (s.match(/::/g) ?? []).length > 1) return null
  // Embedded IPv4 at the end (::ffff:192.0.2.1).
  const v4 = s.match(/(\d+\.\d+\.\d+\.\d+)$/)
  let tail: string[] = []
  if (v4) {
    const n = parseV4(v4[1])
    if (n === null) return null
    tail = [(n >> 16n).toString(16), (n & 0xffffn).toString(16)]
    s = s.slice(0, -v4[1].length)
    if (s.endsWith('::')) s += ''
    else if (s.endsWith(':')) s = s.slice(0, -1)
    else return null
  }
  let groups: string[]
  if (s.includes('::')) {
    const [head, rest] = s.split('::')
    const h = head ? head.split(':') : []
    const r = [...(rest ? rest.split(':') : []), ...tail]
    const fill = 8 - h.length - r.length
    if (fill < 1) return null
    groups = [...h, ...Array(fill).fill('0'), ...r]
  } else {
    groups = [...(s ? s.split(':') : []), ...tail]
  }
  if (groups.length !== 8) return null
  let v = 0n
  for (const g of groups) {
    if (!/^[0-9a-f]{1,4}$/.test(g)) return null
    v = (v << 16n) | BigInt(parseInt(g, 16))
  }
  return v
}

export function parseIp(input: string): Ip | null {
  const s = input.trim().replace(/^\[|\]$/g, '')
  const v4 = parseV4(s)
  if (v4 !== null) return { family: 4, value: v4 }
  const v6 = parseV6(s)
  return v6 === null ? null : { family: 6, value: v6 }
}

export function formatIp(ip: Ip, expanded = false): string {
  if (ip.family === 4) return [24n, 16n, 8n, 0n].map(shift => ((ip.value >> shift) & 255n).toString()).join('.')
  const groups = Array.from({ length: 8 }, (_, i) => Number((ip.value >> BigInt(112 - i * 16)) & 0xffffn))
  if (expanded) return groups.map(g => g.toString(16).padStart(4, '0')).join(':')
  // RFC 5952: compress the longest run of two or more zero groups, the first one on a tie.
  let best = -1, bestLen = 1
  for (let i = 0; i < 8;) {
    if (groups[i] !== 0) { i++; continue }
    let j = i
    while (j < 8 && groups[j] === 0) j++
    if (j - i > bestLen) { best = i; bestLen = j - i }
    i = j
  }
  const hex = groups.map(g => g.toString(16))
  if (best < 0) return hex.join(':')
  return `${hex.slice(0, best).join(':')}::${hex.slice(best + bestLen).join(':')}`
}

export function maskOf(family: Family, prefix: number): bigint {
  const total = BigInt(bits(family))
  const all = (1n << total) - 1n
  return prefix === 0 ? 0n : (all >> (total - BigInt(prefix))) << (total - BigInt(prefix))
}

/** A dotted IPv4 mask → prefix length, or null if its 1 bits aren't contiguous. */
function maskToPrefix(mask: bigint): number | null {
  for (let p = 0; p <= 32; p++) if (maskOf(4, p) === mask) return p
  return null
}

export interface Block {
  family: Family
  /** The address as entered. */
  address: bigint
  prefix: number
  /** No prefix or mask was given; the default (/24, /64) is in use. */
  defaulted: boolean
}

export type BlockError = 'invalid' | 'mask' | 'prefix'

/** "10.0.0.0/8", "10.0.0.0 255.0.0.0", "10.0.0.0/255.0.0.0", "2001:db8::/48", or a bare address. */
export function parseBlock(input: string): Block | BlockError {
  const s = input.trim()
  const m = s.match(/^(\S+?)(?:\s*\/\s*(\S+)|\s+(\S+))?$/)
  if (!m) return 'invalid'
  const ip = parseIp(m[1])
  if (!ip) return 'invalid'
  const suffix = m[2] ?? m[3]
  if (suffix === undefined) return { family: ip.family, address: ip.value, prefix: ip.family === 4 ? 24 : 64, defaulted: true }
  if (/^\d{1,3}$/.test(suffix)) {
    const p = Number(suffix)
    if (p > bits(ip.family)) return 'prefix'
    return { family: ip.family, address: ip.value, prefix: p, defaulted: false }
  }
  const mask = parseIp(suffix)
  if (!mask || mask.family !== 4 || ip.family !== 4) return 'invalid'
  const p = maskToPrefix(mask.value)
  if (p === null) {
    // A wildcard mask (0.0.0.255) is accepted too.
    const inverted = maskToPrefix(~mask.value & 0xffffffffn)
    if (inverted === null) return 'mask'
    return { family: 4, address: ip.value, prefix: inverted, defaulted: false }
  }
  return { family: 4, address: ip.value, prefix: p, defaulted: false }
}

export interface BlockInfo {
  family: Family
  prefix: number
  network: bigint
  last: bigint
  firstUsable: bigint
  lastUsable: bigint
  total: bigint
  usable: bigint
  mask: bigint
  /** The entered address had bits set past the prefix. */
  hostBits: boolean
}

export function blockInfo(block: Pick<Block, 'family' | 'address' | 'prefix'>): BlockInfo {
  const { family, address, prefix } = block
  const mask = maskOf(family, prefix)
  const network = address & mask
  const total = 1n << BigInt(bits(family) - prefix)
  const last = network + total - 1n
  let firstUsable = network, lastUsable = last, usable = total
  if (family === 4 && prefix < 31) {
    firstUsable = network + 1n
    lastUsable = last - 1n
    usable = total - 2n
  }
  return { family, prefix, network, last, firstUsable, lastUsable, total, usable, mask, hostBits: network !== address }
}

export function toIp(family: Family, value: bigint): Ip {
  return { family, value }
}

/** The mask as four binary octets: 11111111.11111111.11111111.00000000 */
export function binaryMask(mask: bigint): string {
  return [24n, 16n, 8n, 0n].map(s => ((mask >> s) & 255n).toString(2).padStart(8, '0')).join('.')
}

/** The reverse-DNS zone that holds the block, on an octet (IPv4) or nibble (IPv6) boundary. */
export function reverseZone(info: BlockInfo): string {
  if (info.family === 4) {
    const octets = Math.floor(info.prefix / 8)
    const parts = formatIp(toIp(4, info.network)).split('.').slice(0, octets).reverse()
    return [...parts, 'in-addr.arpa'].join('.')
  }
  const nibbles = Math.floor(info.prefix / 4)
  const hex = formatIp(toIp(6, info.network), true).replace(/:/g, '').slice(0, nibbles).split('').reverse()
  return [...hex, 'ip6.arpa'].join('.')
}

export type AddressType =
  | 'private' | 'cgnat' | 'loopback' | 'linkLocal' | 'documentation' | 'multicast' | 'reserved' | 'public'
  | 'uniqueLocal' | 'unspecified' | 'mapped' | 'benchmark' | 'thisNetwork'

const SPECIAL: [Family, string, number, AddressType][] = [
  [4, '0.0.0.0', 8, 'thisNetwork'], [4, '10.0.0.0', 8, 'private'], [4, '100.64.0.0', 10, 'cgnat'],
  [4, '127.0.0.0', 8, 'loopback'], [4, '169.254.0.0', 16, 'linkLocal'], [4, '172.16.0.0', 12, 'private'],
  [4, '192.0.2.0', 24, 'documentation'], [4, '192.168.0.0', 16, 'private'], [4, '198.18.0.0', 15, 'benchmark'],
  [4, '198.51.100.0', 24, 'documentation'], [4, '203.0.113.0', 24, 'documentation'], [4, '224.0.0.0', 4, 'multicast'],
  [4, '240.0.0.0', 4, 'reserved'],
  [6, '::', 128, 'unspecified'], [6, '::1', 128, 'loopback'], [6, '::ffff:0:0', 96, 'mapped'],
  [6, '2001:db8::', 32, 'documentation'], [6, 'fc00::', 7, 'uniqueLocal'], [6, 'fe80::', 10, 'linkLocal'],
  [6, 'ff00::', 8, 'multicast'],
]

/** What kind of range a block sits in, judged by its network address and size. */
export function addressType(info: BlockInfo): AddressType {
  for (const [family, net, prefix, type] of SPECIAL) {
    if (family !== info.family || info.prefix < prefix) continue
    if ((info.network & maskOf(family, prefix)) === parseIp(net)!.value) return type
  }
  if (info.family === 6 && (info.network >> 125n) !== 1n) return 'reserved' // outside 2000::/3
  return 'public'
}

/** The subnets of `newPrefix` inside a block, up to `limit` of them. */
export function split(info: BlockInfo, newPrefix: number, limit = 256): { count: bigint; subnets: bigint[] } {
  const count = 1n << BigInt(newPrefix - info.prefix)
  const step = 1n << BigInt(bits(info.family) - newPrefix)
  const subnets: bigint[] = []
  for (let i = 0n; i < count && i < BigInt(limit); i++) subnets.push(info.network + i * step)
  return { count, subnets }
}

/** The fewest CIDR blocks that exactly cover start..end. */
export function rangeToCidrs(family: Family, start: bigint, end: bigint): { network: bigint; prefix: number }[] {
  const total = bits(family)
  const out: { network: bigint; prefix: number }[] = []
  let cur = start
  while (cur <= end) {
    // The largest block that starts at `cur` (alignment) and doesn't pass `end`.
    let size = 0
    while (size < total && ((cur >> BigInt(size)) & 1n) === 0n && cur + (1n << BigInt(size + 1)) - 1n <= end) size++
    out.push({ network: cur, prefix: total - size })
    cur += 1n << BigInt(size)
  }
  return out
}

/** 16777216 → "16,777,216" in the visitor's language. BigInt-safe. */
export function formatCount(n: bigint, lang = 'en-US'): string {
  try {
    return new Intl.NumberFormat(lang).format(n)
  } catch {
    return n.toString()
  }
}
