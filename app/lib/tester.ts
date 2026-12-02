import { Agent, ProxyAgent, fetch as uFetch } from 'undici'
import { SocksClient } from 'socks'
import type { Socket } from 'node:net'

export type Protocol = 'http' | 'socks4' | 'socks5'

interface IpApiResponse {
  status: string
  query?: string
  countryCode?: string
  city?: string
  regionName?: string
  isp?: string
}

export interface TestResult {
  ok: boolean
  ip?: string
  ms?: number
  anonymity?: 'elite' | 'anonymous' | 'transparent' | 'unknown'
  country?: string
  countryCode?: string
  city?: string
  region?: string
  isp?: string
  error?: string
  errorDetail?: string
}

function getErrnoCode(err: unknown): string | undefined {
  if (!(err instanceof Error)) return undefined
  const code = (err as NodeJS.ErrnoException).code
  if (code) return code
  const cause = (err as { cause?: unknown }).cause
  if (cause instanceof Error) return (cause as NodeJS.ErrnoException).code
  return undefined
}

function categorizeError(err: unknown): { error: string; errorDetail: string } {
  const code = getErrnoCode(err)
  // undici's fetch wraps every network error as "fetch failed"; the useful message is on the cause.
  const cause = err instanceof Error ? (err as { cause?: unknown }).cause : undefined
  const msg = cause instanceof Error && cause.message ? cause.message : err instanceof Error ? err.message : String(err)
  const lmsg = msg.toLowerCase()

  if (msg.includes('(407)'))    return { error: 'Auth Required', errorDetail: 'Proxy requires authentication (HTTP 407) — check the username and password' }
  if (code === 'ECONNREFUSED')  return { error: 'Refused',     errorDetail: 'Connection refused — proxy port is closed or server is offline' }
  if (code === 'ENOTFOUND')     return { error: 'DNS Failed',  errorDetail: 'Could not resolve proxy hostname' }
  if (code === 'ECONNRESET')    return { error: 'Reset',       errorDetail: 'Connection was reset by the proxy server' }
  if (code === 'ENETUNREACH' || code === 'EHOSTUNREACH')
                                return { error: 'Unreachable', errorDetail: 'Network or host unreachable' }
  if (code === 'ECONNABORTED')  return { error: 'Aborted',     errorDetail: 'Connection was aborted' }
  if (lmsg.includes('timeout') || lmsg.includes('abort') || code === 'ETIMEDOUT' || code === 'UND_ERR_CONNECT_TIMEOUT')
                                return { error: 'Timeout',     errorDetail: 'Proxy did not respond within the timeout period' }
  if (lmsg.includes('socks'))   return { error: 'SOCKS Error', errorDetail: msg }

  return { error: 'Failed', errorDetail: msg }
}

function categorizeHttpError(status: number): { error: string; errorDetail: string } {
  if (status === 407) return { error: 'Auth Required', errorDetail: 'Proxy requires authentication (HTTP 407) — add username and password' }
  if (status === 401) return { error: 'Unauthorized',  errorDetail: 'Invalid proxy credentials (HTTP 401)' }
  if (status === 403) return { error: 'Forbidden',     errorDetail: 'Proxy refused the request (HTTP 403)' }
  if (status === 429) return { error: 'Rate Limited',  errorDetail: 'Too many requests to the proxy (HTTP 429)' }
  if (status >= 400 && status < 500) return { error: `Error ${status}`, errorDetail: `Proxy returned client error HTTP ${status}` }
  if (status >= 500) return { error: 'Server Error',   errorDetail: `Proxy server returned HTTP ${status}` }
  return { error: `HTTP ${status}`, errorDetail: `Unexpected HTTP status ${status}` }
}

function createDispatcher(
  host: string,
  port: number,
  protocol: Protocol,
  username?: string,
  password?: string,
): Agent | ProxyAgent {
  if (protocol === 'socks4' || protocol === 'socks5') {
    const socksType = protocol === 'socks4' ? 4 : 5
    return new Agent({
      connect: async (options, callback) => {
        try {
          const { socket } = await SocksClient.createConnection({
            proxy: {
              host,
              port,
              type: socksType,
              userId: username,
              password: protocol === 'socks5' ? password : undefined,
            },
            command: 'connect',
            destination: {
              host: options.hostname!,
              // undici passes port "" when the URL uses its scheme's default port; parseInt("") is NaN, which the
              // socks library rejects as "invalid destination", so every SOCKS test failed.
              port: Number(options.port) || (options.protocol === 'https:' ? 443 : 80),
            },
          })
          callback(null, socket as Socket)
        } catch (err) {
          callback(err as Error, null)
        }
      },
    })
  }
  const auth = username && password
    ? `${encodeURIComponent(username)}:${encodeURIComponent(password)}@`
    : ''
  // proxyTunnel: false sends plain-HTTP requests to the proxy as `GET http://host/path`, the way browsers do, instead of
  // opening a CONNECT tunnel. Inside a tunnel the proxy can't add headers (so every proxy graded "elite"), and many
  // proxies only allow CONNECT to port 443 (so they showed as dead).
  return new ProxyAgent({ uri: `http://${auth}${host}:${port}`, proxyTunnel: false })
}

async function proxyFetch(dispatcher: Agent | ProxyAgent, targetUrl: string, timeoutMs: number) {
  return uFetch(targetUrl, { dispatcher, signal: AbortSignal.timeout(timeoutMs) })
}

const ECHO_URLS = ['http://httpbin.org/headers', 'http://postman-echo.com/headers']
/** After the first echo answers, how long to wait for the other one before grading with what we have. */
const ECHO_GRACE_MS = 1500

/**
 * Fetches the header-echo services through the proxy and returns the header names each one saw (lowercased).
 * Both are asked and their answers combined, because each hides some proxy headers behind its own load balancer
 * (httpbin drops Via, both drop X-Forwarded-For); grading on whichever answered first made the result random.
 * Waits for both, but no longer than ECHO_GRACE_MS after the first answer, so one slow service can't stall every test.
 */
async function collectEchoedHeaders(dispatcher: Agent | ProxyAgent, timeoutMs: number): Promise<string[][]> {
  const seen: string[][] = []
  let firstAnswered: () => void = () => {}
  const first = new Promise<void>(resolve => { firstAnswered = resolve })
  const all = Promise.allSettled(ECHO_URLS.map(async url => {
    const res = await proxyFetch(dispatcher, url, timeoutMs)
    if (!res.ok) { await res.body?.cancel().catch(() => {}); return }
    const json = await res.json() as { headers?: Record<string, string> }
    seen.push(Object.keys(json.headers ?? {}).map(k => k.toLowerCase()))
    firstAnswered()
  }))
  await Promise.race([all, first.then(() => new Promise(resolve => setTimeout(resolve, ECHO_GRACE_MS)))])
  return [...seen]
}

export async function testProxy(
  host: string,
  port: number,
  username: string | undefined,
  password: string | undefined,
  timeoutMs: number,
  protocol: Protocol = 'http',
): Promise<TestResult> {
  const dispatcher = createDispatcher(host, port, protocol, username, password)
  const anonTimeout = Math.min(timeoutMs, 5000)

  const start = Date.now()
  let ms = 0

  const [ipSettled, echoes] = await Promise.all([
    Promise.allSettled([
      proxyFetch(dispatcher, 'http://ip-api.com/json', timeoutMs).then(r => { ms = Date.now() - start; return r }),
    ]).then(([r]) => r),
    collectEchoedHeaders(dispatcher, anonTimeout),
  ])

  if (ipSettled.status === 'rejected') {
    return { ok: false, ...categorizeError(ipSettled.reason) }
  }

  const ipResp = ipSettled.value
  if (!ipResp.ok) return { ok: false, ...categorizeHttpError(ipResp.status) }

  const data = await ipResp.json() as IpApiResponse
  if (data.status !== 'success' || !data.query) {
    return { ok: false, error: 'IP lookup failed', errorDetail: 'Connected to proxy but IP lookup returned an unexpected response' }
  }

  let anonymity: 'elite' | 'anonymous' | 'transparent' | 'unknown' = 'unknown'
  if (echoes.length > 0) {
    const keys = echoes.flat()
    if (keys.some(k => ['x-forwarded-for', 'x-real-ip', 'forwarded'].includes(k))) {
      anonymity = 'transparent'
    } else if (keys.some(k => k === 'via' || k.startsWith('proxy-') || k === 'x-proxy-id')) {
      anonymity = 'anonymous'
    } else {
      anonymity = 'elite'
    }
  }

  return {
    ok: true,
    ip: data.query,
    ms,
    anonymity,
    country: data.countryCode,
    countryCode: data.countryCode,
    city: data.city,
    region: data.regionName,
    isp: data.isp ?? '',
  }
}
