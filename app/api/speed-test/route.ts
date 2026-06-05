import { NextRequest, NextResponse } from 'next/server'

export const runtime = 'nodejs'

const MAX_SIZE = 10 * 1024 * 1024 // 10 MB

export async function GET(req: NextRequest) {
  const sizeParam = req.nextUrl.searchParams.get('size')
  const size = Math.min(Math.max(parseInt(sizeParam ?? '1048576') || 1048576, 1024), MAX_SIZE)
  const buf = Buffer.alloc(size)

  return new NextResponse(buf, {
    headers: {
      'Content-Type': 'application/octet-stream',
      'Content-Length': String(size),
      'Cache-Control': 'no-store, no-cache',
      'X-Content-Size': String(size),
    },
  })
}

export async function POST(req: NextRequest) {
  const start = Date.now()
  const body = await req.arrayBuffer()
  return NextResponse.json({ received: body.byteLength, ms: Date.now() - start })
}
