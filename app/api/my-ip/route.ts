import { NextRequest, NextResponse } from 'next/server'
import { lookupGeo } from '../../lib/geo'

export const runtime = 'nodejs'

export async function GET(req: NextRequest) {
  const ip =
    req.headers.get('x-forwarded-for')?.split(',')[0].trim() ||
    req.headers.get('x-real-ip') ||
    '8.8.8.8'

  try {
    return NextResponse.json({ ...await lookupGeo(ip), clientIp: ip })
  } catch {
    return NextResponse.json({ status: 'fail', clientIp: ip, message: 'Geo lookup failed' })
  }
}
