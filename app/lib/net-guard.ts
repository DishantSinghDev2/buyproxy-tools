import { lookup } from 'dns/promises'
import { BlockList, isIP } from 'net'

/**
 * Stops the server-side tools (port scanner, proxy tester) from being pointed at the server's own network:
 * loopback, private, link-local, carrier-grade NAT, multicast and other non-public ranges, for IPv4 and IPv6.
 * Hostnames are resolved first, so a public name that points at a private address is refused too.
 */
const blocked = new BlockList()
for (const [net, prefix] of [
  ['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16],
  ['172.16.0.0', 12], ['192.0.0.0', 24], ['192.0.2.0', 24], ['192.88.99.0', 24], ['192.168.0.0', 16],
  ['198.18.0.0', 15], ['198.51.100.0', 24], ['203.0.113.0', 24], ['224.0.0.0', 4], ['240.0.0.0', 4],
] as const) blocked.addSubnet(net, prefix, 'ipv4')
for (const [net, prefix] of [
  ['::', 128], ['::1', 128], ['64:ff9b::', 96], ['64:ff9b:1::', 48], ['100::', 64], ['2001:db8::', 32],
  ['fc00::', 7], ['fe80::', 10], ['fec0::', 10], ['ff00::', 8],
] as const) blocked.addSubnet(net, prefix, 'ipv6')

export function isPublicAddress(address: string): boolean {
  const family = isIP(address)
  if (family === 4) return !blocked.check(address, 'ipv4')
  if (family === 6) {
    // IPv4-mapped (::ffff:10.0.0.1) and IPv4-compatible forms: judge the embedded IPv4 address.
    const mapped = address.match(/^::(?:ffff:)?(\d+\.\d+\.\d+\.\d+)$/i)
    if (mapped) return !blocked.check(mapped[1], 'ipv4')
    return !blocked.check(address, 'ipv6')
  }
  return false
}

export type ResolveResult = { ok: true; address: string } | { ok: false; error: string }

/** Resolves `host` and returns one public address to connect to, or why it can't be used. */
export async function resolvePublicHost(host: string): Promise<ResolveResult> {
  const name = host.trim().replace(/^\[(.*)\]$/, '$1')
  if (!name || name.length > 253) return { ok: false, error: 'Invalid host' }
  // Local development only: lets you test against proxies on your own machine. Never set this in production.
  if (process.env.ALLOW_PRIVATE_TARGETS === 'true') return { ok: true, address: name }
  if (/^localhost\.?$/i.test(name) || /\.localhost\.?$/i.test(name)) {
    return { ok: false, error: 'Private/loopback hosts are not allowed' }
  }

  let addresses: string[]
  if (isIP(name)) {
    addresses = [name]
  } else {
    try {
      addresses = (await lookup(name, { all: true, verbatim: true })).map(a => a.address)
    } catch {
      return { ok: false, error: 'Host could not be resolved' }
    }
  }
  if (addresses.length === 0) return { ok: false, error: 'Host could not be resolved' }
  // Refuse if ANY address is non-public, so a name can't mix a public and a private answer.
  if (!addresses.every(isPublicAddress)) return { ok: false, error: 'Private/loopback hosts are not allowed' }
  return { ok: true, address: addresses[0] }
}
