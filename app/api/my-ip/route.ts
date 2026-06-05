import { NextRequest, NextResponse } from 'next/server'

export const runtime = 'nodejs'

export async function GET(req: NextRequest) {
  const ip =
    req.headers.get('x-forwarded-for')?.split(',')[0].trim() ||
    req.headers.get('x-real-ip') ||
    '8.8.8.8'

  try {
    const fields = 'status,message,country,countryCode,region,regionName,city,zip,lat,lon,timezone,isp,org,as,asname,mobile,proxy,hosting,query'
    const r = await fetch(`http://ip-api.com/json/${ip}?fields=${fields}`, {
      signal: AbortSignal.timeout(5000),
    })
    const geo = await r.json()
    return NextResponse.json({ ...geo, clientIp: ip })
  } catch {
    return NextResponse.json({ status: 'fail', clientIp: ip, message: 'Geo lookup failed' })
  }
}
