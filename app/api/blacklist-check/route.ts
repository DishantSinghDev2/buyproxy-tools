import { Resolver } from 'dns/promises'
import { isIP } from 'net'
import { NextRequest, NextResponse } from 'next/server'
import { DNSBLS, dnsblQuery, readAnswer, spamhausLists, type DnsblResult } from '../../lib/dnsbl'
import { isPublicAddress } from '../../lib/net-guard'
import { allow, clientIp } from '../../lib/rate-limit'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const NO_STORE = { 'Cache-Control': 'private, no-store' }
const TIMEOUT_MS = 4000

function fail(error: string, status: number) {
  return NextResponse.json({ error }, { status, headers: NO_STORE })
}

/** One resolver per check: each query gets TIMEOUT_MS and one retry, then counts as "couldn't check". */
function resolver(): Resolver {
  return new Resolver({ timeout: TIMEOUT_MS / 2, tries: 2 })
}

async function checkList(r: Resolver, ip: string, list: (typeof DNSBLS)[number]): Promise<DnsblResult> {
  const name = dnsblQuery(ip, list.zone)
  let codes: string[]
  try {
    codes = await r.resolve4(name)
  } catch (e) {
    const code = (e as NodeJS.ErrnoException).code
    // NXDOMAIN (ENOTFOUND) and "no A record" (ENODATA) both mean: not on this list.
    if (code === 'ENOTFOUND' || code === 'ENODATA') return { id: list.id, status: 'clean' }
    return { id: list.id, status: 'unknown' }
  }
  const { status, refused } = readAnswer(codes)
  const result: DnsblResult = { id: list.id, status, ...(refused && { refused }) }
  if (status !== 'listed') return result
  result.codes = codes
  if (list.id === 'spamhaus') result.spamhaus = spamhausLists(codes)
  try {
    const txt = (await r.resolveTxt(name)).map(parts => parts.join('')).join(' ').trim()
    if (txt) result.reason = txt.slice(0, 300)
  } catch {}
  return result
}

/** GET /api/blacklist-check?q=<IPv4 or hostname>, or ?self=1 for the visitor's own address. */
export async function GET(req: NextRequest) {
  if (!allow(req, 'blacklist', 12)) return fail('rateLimited', 429)

  const self = req.nextUrl.searchParams.get('self') === '1'
  const q = (self ? clientIp(req) : req.nextUrl.searchParams.get('q') ?? '').trim().toLowerCase().replace(/\.$/, '')
  if (!q || q.length > 253) return fail('invalid', 400)

  let ip = q
  let host: string | undefined
  const family = isIP(q)
  if (family === 6) {
    const mapped = q.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/)
    if (!mapped) return fail('ipv6', 400)
    ip = mapped[1]
  } else if (family === 0) {
    if (!/^(?=.{1,253}$)([a-z0-9_](?:[a-z0-9_-]{0,61}[a-z0-9])?\.)+[a-z][a-z0-9-]{0,62}$/.test(q)) return fail('invalid', 400)
    try {
      const addresses = await resolver().resolve4(q)
      if (!addresses.length) return fail('notFound', 404)
      ip = addresses[0]
      host = q
    } catch {
      return fail('notFound', 404)
    }
  }
  if (!isPublicAddress(ip)) return fail('private', 400)

  const r = resolver()
  const results = await Promise.all(DNSBLS.map(list => checkList(r, ip, list)))
  return NextResponse.json({ ip, ...(host && { host }), results }, { headers: NO_STORE })
}
