import { NextRequest, NextResponse } from 'next/server'
import {
  DOMAIN, RECORD_TYPES, TYPE_NUMBERS, reverseName, tidyName, tidyValue,
  type DnsRecord, type LookupAnswer, type RecordType, type ResolverAnswer, type ResolverId,
} from '../../lib/dns-records'
import { allow } from '../../lib/rate-limit'
import { formatIp, parseIp } from '../../lib/subnet'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const NO_STORE = { 'Cache-Control': 'private, no-store' }
const TIMEOUT_MS = 5000

interface DohJson {
  Status: number
  AD?: boolean
  Answer?: { name: string; type: number; TTL: number; data: string }[]
}

/** DNS over HTTPS, JSON flavour. Both resolvers take ?name=&type= and answer in the same shape. */
async function doh(resolver: ResolverId, name: string, type: RecordType): Promise<DohJson> {
  const url = resolver === 'cloudflare'
    ? `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(name)}&type=${type}`
    : `https://dns.google/resolve?name=${encodeURIComponent(name)}&type=${type}`
  const r = await fetch(url, { headers: { accept: 'application/dns-json' }, signal: AbortSignal.timeout(TIMEOUT_MS), cache: 'no-store' })
  if (!r.ok) throw new Error(`DoH ${r.status}`)
  return (await r.json()) as DohJson
}

async function ask(resolver: ResolverId, name: string, types: readonly RecordType[]): Promise<ResolverAnswer> {
  const answers = await Promise.allSettled(types.map(type => doh(resolver, name, type)))
  const ok = answers.filter((a): a is PromiseFulfilledResult<DohJson> => a.status === 'fulfilled').map(a => a.value)
  if (!ok.length) return { status: 'error', ad: false, records: [] }
  if (ok.some(a => a.Status === 3)) return { status: 'nxdomain', ad: ok.some(a => a.AD), records: [] }
  const records: DnsRecord[] = []
  answers.forEach((a, i) => {
    if (a.status !== 'fulfilled') return
    const type = types[i]
    for (const rec of a.value.Answer ?? []) {
      if (rec.type !== TYPE_NUMBERS[type]) continue
      records.push({ type, name: tidyName(rec.name), ttl: rec.TTL, value: tidyValue(type, rec.data) })
    }
  })
  const servfail = ok.every(a => a.Status === 2)
  return { status: servfail ? 'servfail' : 'ok', ad: ok.some(a => a.Status === 0 && a.AD === true), records }
}

/** GET /api/dns-lookup?name=example.com&resolver=cloudflare|google|both */
export async function GET(req: NextRequest) {
  const fail = (error: LookupAnswer['error'], status: number) =>
    NextResponse.json({ name: '', resolvers: {}, error } satisfies LookupAnswer, { status, headers: NO_STORE })
  if (!allow(req, 'dns-lookup', 20)) return fail('rateLimited', 429)

  let input = (req.nextUrl.searchParams.get('name') ?? '').trim().toLowerCase()
  // Accept a pasted URL or an email address too: keep just the host.
  if (!parseIp(input)) {
    input = input.replace(/^[a-z][a-z0-9+.-]*:\/\//, '').replace(/^[^@/]*@/, '').replace(/[/?#].*$/, '').replace(/:\d+$/, '').replace(/\.$/, '')
  }
  const choice = req.nextUrl.searchParams.get('resolver')
  const resolvers: ResolverId[] = choice === 'both' ? ['cloudflare', 'google'] : choice === 'google' ? ['google'] : ['cloudflare']

  let name: string
  let types: readonly RecordType[]
  let ip: string | undefined
  const parsed = parseIp(input)
  if (parsed) {
    ip = formatIp(parsed)
    name = parsed.family === 4 ? reverseName(ip) : reverseName(ip, formatIp(parsed, true))
    types = ['PTR']
  } else if (DOMAIN.test(input)) {
    name = input
    types = RECORD_TYPES
  } else {
    return fail('invalid', 400)
  }

  const results = await Promise.all(resolvers.map(r => ask(r, name, types)))
  const body: LookupAnswer = { name, ...(ip && { ip }), resolvers: Object.fromEntries(resolvers.map((r, i) => [r, results[i]])) }
  if (results.every(r => r.status === 'error')) body.error = 'failed'
  return NextResponse.json(body, { headers: NO_STORE })
}
