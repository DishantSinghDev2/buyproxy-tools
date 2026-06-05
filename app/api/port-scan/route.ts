import { NextRequest, NextResponse } from 'next/server'
import * as net from 'net'

export const runtime = 'nodejs'

const MAX_PORTS = 50
const MAX_TIMEOUT = 10000

function isBlockedHost(host: string): boolean {
  if (host === 'localhost' || host === '::1') return true
  const parts = host.split('.').map(Number)
  if (parts.length !== 4 || parts.some(isNaN)) return false
  if (parts[0] === 127) return true
  if (parts[0] === 10) return true
  if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true
  if (parts[0] === 192 && parts[1] === 168) return true
  if (parts[0] === 169 && parts[1] === 254) return true
  if (parts[0] === 0) return true
  return false
}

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

  if (isBlockedHost(host)) {
    return NextResponse.json({ error: 'Private/loopback hosts are not allowed' }, { status: 403 })
  }

  const sanitizedPorts = ports
    .filter(p => Number.isInteger(p) && p >= 1 && p <= 65535)
    .slice(0, MAX_PORTS)

  if (sanitizedPorts.length === 0) {
    return NextResponse.json({ error: 'No valid ports provided' }, { status: 400 })
  }

  const clampedTimeout = Math.min(Math.max(timeout, 200), MAX_TIMEOUT)
  const results = await Promise.all(sanitizedPorts.map(p => scanPort(host, p, clampedTimeout)))

  return NextResponse.json({ host, results })
}
