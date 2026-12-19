import { NextRequest, NextResponse } from 'next/server'
import { lookupGeo } from '../../lib/geo'

export const runtime = 'nodejs'

export async function GET(req: NextRequest) {
  const query = (req.nextUrl.searchParams.get('ip') || req.nextUrl.searchParams.get('q') || '').trim()

  if (!query) {
    return NextResponse.json({ error: 'Missing ip parameter' }, { status: 400 })
  }

  try {
    return NextResponse.json(await lookupGeo(query))
  } catch {
    return NextResponse.json({ status: 'fail', query, message: 'Lookup failed' }, { status: 502 })
  }
}
