import { NextRequest, NextResponse } from 'next/server'

export const runtime = 'nodejs'

export async function GET(req: NextRequest) {
  const query = (req.nextUrl.searchParams.get('ip') || req.nextUrl.searchParams.get('q') || '').trim()

  if (!query) {
    return NextResponse.json({ error: 'Missing ip parameter' }, { status: 400 })
  }

  try {
    const fields = 'status,message,country,countryCode,region,regionName,city,zip,lat,lon,timezone,isp,org,as,asname,mobile,proxy,hosting,query'
    const r = await fetch(`http://ip-api.com/json/${encodeURIComponent(query)}?fields=${fields}`, {
      signal: AbortSignal.timeout(5000),
    })
    const geo = await r.json()
    return NextResponse.json(geo)
  } catch {
    return NextResponse.json({ status: 'fail', query, message: 'Lookup failed' }, { status: 502 })
  }
}
