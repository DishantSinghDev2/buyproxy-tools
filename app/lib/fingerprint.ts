/**
 * Browser-side checks for the browser fingerprint test. Each compares two things a website can read and says whether
 * they fit together. Everything here runs in the visitor's browser; nothing is sent anywhere.
 */

export type Level = 'ok' | 'info' | 'warn' | 'bad'

/** The main languages of a country, by ISO code, for the language check. Countries not listed aren't judged. */
const COUNTRY_LANGS: Record<string, string[]> = {
  US: ['en', 'es'], GB: ['en'], CA: ['en', 'fr'], AU: ['en'], NZ: ['en'], IE: ['en', 'ga'], ZA: ['en', 'af', 'zu', 'xh'],
  NG: ['en'], KE: ['en', 'sw'], IN: ['en', 'hi', 'bn', 'te', 'mr', 'ta', 'ur', 'gu', 'kn', 'ml', 'pa'], PK: ['ur', 'en'],
  BD: ['bn'], DE: ['de'], AT: ['de'], CH: ['de', 'fr', 'it', 'rm'], FR: ['fr'], BE: ['nl', 'fr', 'de'], NL: ['nl'],
  LU: ['lb', 'fr', 'de'], ES: ['es', 'ca', 'gl', 'eu'], PT: ['pt'], IT: ['it'], PL: ['pl'], CZ: ['cs'], SK: ['sk'],
  HU: ['hu'], RO: ['ro'], BG: ['bg'], GR: ['el'], RS: ['sr'], HR: ['hr'], SI: ['sl'], LT: ['lt'], LV: ['lv'], EE: ['et'],
  SE: ['sv'], NO: ['no', 'nb', 'nn'], DK: ['da'], FI: ['fi', 'sv'], IS: ['is'], RU: ['ru'], UA: ['uk', 'ru'],
  BY: ['be', 'ru'], KZ: ['kk', 'ru'], GE: ['ka'], AM: ['hy'], AZ: ['az'], TR: ['tr'], IL: ['he', 'ar'], IR: ['fa'],
  SA: ['ar'], AE: ['ar', 'en'], EG: ['ar'], MA: ['ar', 'fr'], DZ: ['ar', 'fr'], TN: ['ar', 'fr'], IQ: ['ar', 'ku'],
  JO: ['ar'], LB: ['ar', 'fr'], KW: ['ar'], QA: ['ar'], JP: ['ja'], KR: ['ko'], CN: ['zh'], TW: ['zh'], HK: ['zh', 'en'],
  SG: ['en', 'zh', 'ms', 'ta'], MY: ['ms', 'en', 'zh'], ID: ['id', 'jv'], PH: ['fil', 'tl', 'en'], VN: ['vi'], TH: ['th'],
  BR: ['pt'], MX: ['es'], AR: ['es'], CO: ['es'], CL: ['es'], PE: ['es'], VE: ['es'], EC: ['es'], UY: ['es'],
  PY: ['es', 'gn'], BO: ['es'], CR: ['es'], PA: ['es'], DO: ['es'], GT: ['es'], HN: ['es'], SV: ['es'], NI: ['es'],
  CU: ['es'], PR: ['es', 'en'],
}

/** Whether the browser's languages fit a country: null when we don't know the country's languages. */
export function languagesFit(languages: readonly string[], country?: string): boolean | null {
  if (!country) return null
  const langs = COUNTRY_LANGS[country.toUpperCase()]
  if (!langs) return null
  return languages.some(l => {
    const [base, region] = l.toLowerCase().split('-')
    return langs.includes(base) || region === country.toLowerCase()
  })
}

/** "GMT+05:30" for a time zone right now, or null if the browser doesn't know it. */
export function utcOffset(timeZone: string, at = new Date()): string | null {
  try {
    const part = new Intl.DateTimeFormat('en-US', { timeZone, timeZoneName: 'longOffset' }).formatToParts(at).find(p => p.type === 'timeZoneName')
    return part?.value ?? null
  } catch {
    return null
  }
}

export type Os = 'Windows' | 'macOS' | 'iOS' | 'Android' | 'ChromeOS' | 'Linux'

export function osFromUserAgent(ua: string): Os | null {
  if (/Windows NT/.test(ua)) return 'Windows'
  if (/iPhone|iPad|iPod/.test(ua)) return 'iOS'
  if (/Android/.test(ua)) return 'Android'
  if (/CrOS/.test(ua)) return 'ChromeOS'
  if (/Mac OS X|Macintosh/.test(ua)) return 'macOS'
  if (/Linux|X11/.test(ua)) return 'Linux'
  return null
}

/** The OS from client hints' platform or navigator.platform. */
export function osFromPlatform(platform: string): Os | null {
  const p = platform.toLowerCase()
  if (p.startsWith('win')) return 'Windows'
  if (p.startsWith('mac')) return 'macOS'
  if (/iphone|ipad|ipod|^ios/.test(p)) return 'iOS'
  if (p.startsWith('android')) return 'Android'
  if (p.includes('chrome os') || p.includes('chromeos') || p.includes('cros')) return 'ChromeOS'
  if (p.startsWith('linux')) return 'Linux'
  return null
}

/** Android reports a Linux platform and ChromeOS a Linux one in navigator.platform; an iPad can ask for the Mac site. */
export function osAgree(fromUa: Os, fromPlatform: Os): boolean {
  if (fromUa === fromPlatform) return true
  if (fromPlatform === 'Linux' && (fromUa === 'Android' || fromUa === 'ChromeOS')) return true
  if (fromUa === 'macOS' && fromPlatform === 'iOS') return true
  return false
}

/** Browser name and major version from a user agent string. */
export function browserFromUserAgent(ua: string): { name: string; version: number } | null {
  const rules: [string, RegExp][] = [
    ['Edge', /Edg(?:A|iOS)?\/(\d+)/], ['Opera', /OPR\/(\d+)/], ['Samsung Internet', /SamsungBrowser\/(\d+)/],
    ['Firefox', /(?:Firefox|FxiOS)\/(\d+)/], ['Chrome', /(?:Chrome|CriOS)\/(\d+)/], ['Safari', /Version\/(\d+).*Safari/],
  ]
  for (const [name, re] of rules) {
    const m = ua.match(re)
    if (m) return { name, version: Number(m[1]) }
  }
  return null
}

/** The Chromium version in a user agent (Chrome, Edge, Opera and others all carry Chrome/NNN). */
export function chromiumVersion(ua: string): number | null {
  const m = ua.match(/Chrome\/(\d+)/)
  return m ? Number(m[1]) : null
}

const SOFTWARE_GPU = /SwiftShader|llvmpipe|softpipe|Software|Mesa OffScreen|Basic Render/i

export function isSoftwareRenderer(renderer: string): boolean {
  return SOFTWARE_GPU.test(renderer)
}

/** FNV-1a, 32 bits, as 8 hex digits: a short, stable tag for a canvas drawing. */
export function fnv1a(text: string): string {
  let h = 0x811c9dc5
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return (h >>> 0).toString(16).padStart(8, '0')
}

const PRIVATE_V4 = /^(10\.|127\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.)/

export function isPrivateAddress(ip: string): boolean {
  if (ip.includes(':')) return /^(fe80|fc|fd|::1$)/i.test(ip)
  return PRIVATE_V4.test(ip)
}

/** The addresses WebRTC reveals, from the ICE candidates of a throwaway connection to a public STUN server. */
export function webrtcAddresses(timeoutMs = 4000): Promise<string[]> {
  return new Promise(resolve => {
    if (typeof RTCPeerConnection === 'undefined') { resolve([]); return }
    const found = new Set<string>()
    let pc: RTCPeerConnection
    try {
      pc = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] })
    } catch {
      resolve([])
      return
    }
    const done = () => { try { pc.close() } catch {} ; resolve([...found]) }
    const timer = setTimeout(done, timeoutMs)
    pc.onicecandidate = e => {
      if (!e.candidate) { clearTimeout(timer); done(); return }
      // "candidate:… 1 udp 2122260223 203.0.113.7 54321 typ srflx …": the address is the fifth field.
      const address = e.candidate.candidate.split(' ')[4]
      if (address && !address.endsWith('.local') && /^[0-9a-f.:]+$/i.test(address)) found.add(address)
    }
    pc.createDataChannel('')
    pc.createOffer().then(o => pc.setLocalDescription(o)).catch(() => { clearTimeout(timer); done() })
  })
}

/** Fonts to probe for; a browser that reports many of them installed is easier to tell apart. */
export const PROBE_FONTS = [
  'Arial', 'Arial Black', 'Calibri', 'Cambria', 'Candara', 'Comic Sans MS', 'Consolas', 'Constantia', 'Corbel',
  'Courier New', 'Franklin Gothic Medium', 'Garamond', 'Georgia', 'Gill Sans', 'Helvetica', 'Helvetica Neue',
  'Impact', 'Lucida Console', 'Lucida Grande', 'Menlo', 'Monaco', 'Palatino', 'Segoe UI', 'SF Pro Text', 'Tahoma',
  'Times New Roman', 'Trebuchet MS', 'Verdana', 'Ubuntu', 'DejaVu Sans', 'Liberation Sans', 'Noto Sans', 'Roboto',
  'Cantarell', 'Fira Sans', 'Source Sans Pro', 'Open Sans', 'Lato', 'MS Gothic', 'SimSun',
]

/** How many of PROBE_FONTS the browser draws differently from its fallback fonts, i.e. has installed. */
export function countInstalledFonts(): number {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  if (!ctx) return 0
  const sample = 'mmmmmmmmmmlli1WQ@#'
  const bases = ['monospace', 'sans-serif', 'serif']
  const width = (font: string) => { ctx.font = `72px ${font}`; return ctx.measureText(sample).width }
  const baseWidths = bases.map(b => width(b))
  return PROBE_FONTS.filter(f => bases.some((b, i) => width(`"${f}", ${b}`) !== baseWidths[i])).length
}

/** A hash of a small drawing: the same browser on the same device draws it the same way every time. */
export function canvasHash(): string | null {
  try {
    const canvas = document.createElement('canvas')
    canvas.width = 240
    canvas.height = 60
    const ctx = canvas.getContext('2d')
    if (!ctx) return null
    ctx.textBaseline = 'top'
    ctx.font = '16px Arial'
    ctx.fillStyle = '#f60'
    ctx.fillRect(100, 1, 62, 20)
    ctx.fillStyle = '#069'
    ctx.fillText('BuyProxy Tools, 😀 ∑', 2, 15)
    ctx.fillStyle = 'rgba(102, 204, 0, 0.7)'
    ctx.fillText('BuyProxy Tools, 😀 ∑', 4, 17)
    ctx.beginPath()
    ctx.arc(50, 30, 20, 0, Math.PI * 2)
    ctx.stroke()
    return fnv1a(canvas.toDataURL())
  } catch {
    return null
  }
}

/** The graphics card WebGL reports, or null when the browser hides it or has no WebGL. */
export function webglRenderer(): string | null {
  try {
    const canvas = document.createElement('canvas')
    const gl = (canvas.getContext('webgl') || canvas.getContext('experimental-webgl')) as WebGLRenderingContext | null
    if (!gl) return null
    const ext = gl.getExtension('WEBGL_debug_renderer_info')
    const renderer = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)
    return typeof renderer === 'string' && renderer ? renderer : null
  } catch {
    return null
  }
}
