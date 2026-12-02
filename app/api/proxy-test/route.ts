import { NextRequest, NextResponse } from 'next/server'
import { decryptPayload } from '@/app/lib/crypto'
import { testProxy } from '@/app/lib/tester'
import type { Protocol } from '@/app/lib/tester'
import { resolvePublicHost } from '@/app/lib/net-guard'
import { isIP } from 'net'

export const runtime = 'nodejs'

export async function POST(req: NextRequest) {
  let input: {
    epk?: string; iv?: string; ct?: string
    host?: string; port?: number; username?: string; password?: string
    protocol?: Protocol
    timeout?: number
  }
  try {
    input = await req.json()
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON' }, { status: 400 })
  }

  const { timeout = 15000 } = input
  const isEncrypted = input.epk && input.iv && input.ct

  let host: string
  let port: number
  let username: string | undefined
  let password: string | undefined
  let protocol: Protocol = 'http'

  if (isEncrypted) {
    const privKeyJwk = process.env.ECDH_PRIVATE_KEY_JWK
    if (!privKeyJwk) {
      return NextResponse.json({ ok: false, error: 'Encryption key not configured' }, { status: 503 })
    }
    try {
      const decrypted = await decryptPayload(input.epk!, input.iv!, input.ct!, privKeyJwk)
      host = decrypted.host
      port = decrypted.port
      username = decrypted.username
      password = decrypted.password
      protocol = decrypted.protocol ?? 'http'
    } catch {
      return NextResponse.json({ ok: false, error: 'Decryption failed' }, { status: 400 })
    }
  } else if (input.host && input.port) {
    host = input.host
    port = input.port
    username = input.username
    password = input.password
    protocol = input.protocol ?? 'http'
  } else {
    return NextResponse.json({ ok: false, error: 'Missing required fields' }, { status: 400 })
  }

  // Proxies must be public: never let the tester reach the server's own network.
  const target = await resolvePublicHost(String(host))
  if (!target.ok) {
    return NextResponse.json(
      { ok: false, error: target.error.startsWith('Private') ? 'Blocked' : 'DNS Failed', errorDetail: target.error.startsWith('Private') ? 'Private, loopback and reserved addresses cannot be tested' : 'Could not resolve proxy hostname' },
      { status: target.error.startsWith('Private') ? 403 : 400 },
    )
  }
  // Connect to the address that was checked (IPv4 only; IPv6 literals would need brackets in the proxy URI).
  const connectHost = isIP(target.address) === 4 ? target.address : host

  const result = await testProxy(connectHost, port, username, password, timeout, protocol)
  return NextResponse.json(result)
}
