import { NextRequest, NextResponse } from 'next/server'
import dns from 'dns/promises'
import { lookupGeo } from '../../lib/geo'

export const runtime = 'nodejs'

async function reverseCheck(ip: string): Promise<string | null> {
  try {
    const hosts = await dns.reverse(ip)
    return hosts[0] ?? null
  } catch {
    return null
  }
}

async function dohCheck(url: string, label: string): Promise<{ label: string; resolved: string | null; latency: number }> {
  const start = Date.now()
  try {
    const r = await fetch(`${url}?name=example.com&type=A`, {
      headers: { Accept: 'application/dns-json' },
      signal: AbortSignal.timeout(4000),
    })
    const data = await r.json() as { Answer?: { data: string }[] }
    return { label, resolved: data.Answer?.[0]?.data ?? null, latency: Date.now() - start }
  } catch {
    return { label, resolved: null, latency: Date.now() - start }
  }
}

export async function GET(req: NextRequest) {
  const clientIp =
    req.headers.get('x-forwarded-for')?.split(',')[0].trim() ||
    req.headers.get('x-real-ip') ||
    'unknown'

  const [reverseDns, cloudflare, google, geo] = await Promise.all([
    reverseCheck(clientIp),
    dohCheck('https://cloudflare-dns.com/dns-query', 'Cloudflare'),
    dohCheck('https://dns.google/resolve', 'Google'),
    lookupGeo(clientIp, 4000)
      .then(({ status, country, countryCode, isp, org, as, proxy, hosting }) => ({ status, country, countryCode, isp, org, as, proxy, hosting }))
      .catch(() => ({})),
  ])

  return NextResponse.json({
    clientIp,
    reverseDns,
    geo,
    dohTests: [cloudflare, google],
  })
}
