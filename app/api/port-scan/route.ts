import { NextRequest, NextResponse } from 'next/server'
import * as net from 'net'
import { resolvePublicHost } from '../../lib/net-guard'

export const runtime = 'nodejs'

const MAX_PORTS = 50
const MAX_TIMEOUT = 10000

function scanPort(host: string, port: number, timeout: number): Promise<{ port: number; open: boolean; ms: number }> {
  return new Promise(resolve => {
    const start = Date.now()
    const socket = new net.Socket()
    let done = false

    const finish = (open: boolean) => {
      if (done) return
      done = true
      socket.destroy()
      resolve({ port, open, ms: Date.now() - start })
    }

    socket.setTimeout(timeout)
    socket.on('connect', () => finish(true))
    socket.on('timeout', () => finish(false))
    socket.on('error', () => finish(false))
    socket.connect(port, host)
  })
}

export async function POST(req: NextRequest) {
  let body: { host?: string; ports?: number[]; timeout?: number }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const { host, ports, timeout = 3000 } = body

  if (!host || !Array.isArray(ports) || ports.length === 0) {
    return NextResponse.json({ error: 'Missing host or ports' }, { status: 400 })
  }

  if (typeof host !== 'string') {
    return NextResponse.json({ error: 'Missing host or ports' }, { status: 400 })
  }

  // Resolve once and scan the resolved public address, so DNS can't point the scan elsewhere afterwards.
  const target = await resolvePublicHost(host)
  if (!target.ok) {
    const status = target.error.startsWith('Private') ? 403 : 400
    return NextResponse.json({ error: target.error }, { status })
  }

  const sanitizedPorts = ports
    .filter(p => Number.isInteger(p) && p >= 1 && p <= 65535)
    .slice(0, MAX_PORTS)

  if (sanitizedPorts.length === 0) {
    return NextResponse.json({ error: 'No valid ports provided' }, { status: 400 })
  }

  const clampedTimeout = Math.min(Math.max(timeout, 200), MAX_TIMEOUT)
  const results = await Promise.all(sanitizedPorts.map(p => scanPort(target.address, p, clampedTimeout)))

  return NextResponse.json({ host, results })
}
