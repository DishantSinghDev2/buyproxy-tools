import { NextRequest, NextResponse } from 'next/server'
import { parseUA, pickUaHeaders } from '../../lib/user-agent'

export const runtime = 'nodejs'

export async function GET(req: NextRequest) {
  // The "Parse a Custom User Agent" box sends the string to parse in X-Custom-UA; otherwise parse the caller's own.
  const custom = req.headers.get('x-custom-ua')?.trim().slice(0, 1000)
  const ua = custom || (req.headers.get('user-agent') ?? '')
  const parsed = parseUA(ua)

  const headers = pickUaHeaders(k => req.headers.get(k))

  return NextResponse.json({ ua, parsed, headers })
}
