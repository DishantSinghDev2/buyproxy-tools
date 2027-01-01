'use client'

import { useEffect, useState } from 'react'
import { FINGERPRINT, countryName, fill, type FingerprintStrings } from '../../i18n/tool-strings'
import {
  PROBE_FONTS, browserFromUserAgent, canvasHash, chromiumVersion, countInstalledFonts, isPrivateAddress,
  isSoftwareRenderer, languagesFit, osAgree, osFromPlatform, osFromUserAgent, utcOffset, webglRenderer, webrtcAddresses,
  type Level,
} from '../../lib/fingerprint'
import { chipStyle } from '../../lib/tint'

interface IpInfo {
  clientIp?: string
  status?: string
  timezone?: string
  countryCode?: string
  country?: string
  city?: string
}

interface UaData {
  brands?: { brand: string; version: string }[]
  platform?: string
}

interface Check {
  key: keyof FingerprintStrings['checks']
  level: Level
  text: string
}

interface Report {
  ip: IpInfo
  checks: Check[]
  more: { key: keyof FingerprintStrings['more']; value: string }[]
}

const LEVEL_COLOR: Record<Level, string> = { ok: 'var(--ok)', info: 'var(--ink-3)', warn: 'var(--warn)', bad: 'var(--bad)' }
const LEVEL_MARK: Record<Level, string> = { ok: '✓', info: 'i', warn: '!', bad: '✕' }

async function collect(t: FingerprintStrings, lang?: string): Promise<Report> {
  const [ip, rtc] = await Promise.all([
    fetch('/api/my-ip').then(r => r.json() as Promise<IpInfo>).catch(() => ({}) as IpInfo),
    webrtcAddresses(),
  ])
  const nav = navigator as Navigator & { userAgentData?: UaData; deviceMemory?: number; globalPrivacyControl?: boolean }
  const r = t.results
  const checks: Check[] = []
  const geoOk = ip.status === 'success'
  const country = countryName(lang, ip.countryCode, ip.country) ?? ip.countryCode ?? ''

  // Time zone
  const browserTz = Intl.DateTimeFormat().resolvedOptions().timeZone
  if (!geoOk || !ip.timezone) checks.push({ key: 'timezone', level: 'info', text: fill(r.tzUnknown, { browser: browserTz }) })
  else if (ip.timezone === browserTz) checks.push({ key: 'timezone', level: 'ok', text: fill(r.tzMatch, { browser: browserTz, ip: ip.timezone }) })
  else if (utcOffset(ip.timezone) === utcOffset(browserTz)) checks.push({ key: 'timezone', level: 'ok', text: fill(r.tzOffset, { browser: browserTz, ip: ip.timezone }) })
  else checks.push({ key: 'timezone', level: 'bad', text: fill(r.tzMismatch, { browser: browserTz, ip: ip.timezone }) })

  // Languages
  const langs = [...(navigator.languages?.length ? navigator.languages : [navigator.language])]
  const fit = geoOk ? languagesFit(langs, ip.countryCode) : null
  const langList = langs.slice(0, 5).join(', ')
  if (fit === null) checks.push({ key: 'languages', level: 'info', text: fill(r.langUnknown, { langs: langList }) })
  else checks.push({ key: 'languages', level: fit ? 'ok' : 'warn', text: fill(fit ? r.langMatch : r.langOther, { langs: langList, country }) })

  // WebRTC
  const publicRtc = rtc.filter(a => !isPrivateAddress(a))
  const localRtc = rtc.filter(a => isPrivateAddress(a))
  if (!rtc.length) checks.push({ key: 'webrtc', level: 'ok', text: r.rtcNone })
  else if (!publicRtc.length) checks.push({ key: 'webrtc', level: 'ok', text: fill(r.rtcLocal, { ips: localRtc.join(', ') }) })
  else if (ip.clientIp && publicRtc.every(a => a === ip.clientIp)) checks.push({ key: 'webrtc', level: 'ok', text: fill(r.rtcSame, { ips: publicRtc.join(', ') }) })
  else checks.push({ key: 'webrtc', level: 'bad', text: fill(r.rtcLeak, { ips: publicRtc.join(', ') }) })

  // User agent and client hints
  const ua = navigator.userAgent
  const browser = browserFromUserAgent(ua)
  const uaLabel = browser ? `${browser.name} ${browser.version}` : ua.slice(0, 40)
  const brands = nav.userAgentData?.brands?.filter(b => !/not.?a.?brand/i.test(b.brand)) ?? []
  if (nav.userAgentData && brands.length) {
    const chromium = brands.find(b => b.brand === 'Chromium') ?? brands[0]
    const main = brands.find(b => b.brand !== 'Chromium') ?? chromium
    const uaChromium = chromiumVersion(ua)
    const chLabel = `${main.brand} ${main.version}`
    if (uaChromium === null) checks.push({ key: 'clientHints', level: 'bad', text: fill(r.chSpoofed, { ua: uaLabel }) })
    else if (uaChromium !== Number(chromium.version)) checks.push({ key: 'clientHints', level: 'bad', text: fill(r.chMismatch, { ua: uaLabel, ch: chLabel }) })
    else checks.push({ key: 'clientHints', level: 'ok', text: fill(r.chMatch, { brand: main.brand, version: main.version }) })
  } else if (browser && ['Chrome', 'Edge', 'Opera'].includes(browser.name) && browser.version >= 90 && !/CriOS|EdgiOS/.test(ua)) {
    checks.push({ key: 'clientHints', level: 'warn', text: fill(r.chMismatch, { ua: uaLabel, ch: t.notSent }) })
  } else {
    checks.push({ key: 'clientHints', level: 'info', text: r.chMissing })
  }

  // Operating system
  const uaOs = osFromUserAgent(ua)
  const platform = nav.userAgentData?.platform || navigator.platform || ''
  const platOs = osFromPlatform(platform)
  if (uaOs && platOs) {
    if (osAgree(uaOs, platOs)) checks.push({ key: 'os', level: 'ok', text: fill(r.osMatch, { os: uaOs }) })
    else checks.push({ key: 'os', level: 'bad', text: fill(r.osMismatch, { ua: uaOs, platform }) })
  } else {
    checks.push({ key: 'os', level: 'info', text: fill(r.osMismatch, { ua: uaOs ?? '?', platform: platform || '?' }) })
  }

  // Automation
  checks.push(navigator.webdriver
    ? { key: 'automation', level: 'bad', text: r.webdriverOn }
    : { key: 'automation', level: 'ok', text: r.webdriverOff })

  // Graphics
  const renderer = webglRenderer()
  if (!renderer) checks.push({ key: 'gpu', level: 'info', text: r.gpuHidden })
  else if (isSoftwareRenderer(renderer)) checks.push({ key: 'gpu', level: 'warn', text: fill(r.gpuSoftware, { renderer }) })
  else checks.push({ key: 'gpu', level: 'ok', text: fill(r.gpuHardware, { renderer }) })

  // Screen and window
  const sw = screen.width, sh = screen.height
  const ww = window.outerWidth || window.innerWidth, wh = window.outerHeight || window.innerHeight
  const screenText = `${sw} × ${sh}`, windowText = `${ww} × ${wh}`
  if (sw === 800 && sh === 600) checks.push({ key: 'screen', level: 'warn', text: fill(r.screenHeadless, { screen: screenText }) })
  else if (ww > sw + 16 || wh > sh + 16) checks.push({ key: 'screen', level: 'warn', text: fill(r.screenOdd, { screen: screenText, window: windowText }) })
  else checks.push({ key: 'screen', level: 'ok', text: fill(r.screenOk, { screen: screenText, window: windowText }) })

  const memory = nav.deviceMemory
  const more: Report['more'] = [
    { key: 'userAgent', value: ua },
    { key: 'platform', value: platform || t.notSent },
    { key: 'cores', value: navigator.hardwareConcurrency ? String(navigator.hardwareConcurrency) : t.notSent },
    { key: 'memory', value: memory ? (memory >= 8 ? fill(t.memoryValue, { n: memory }) : `${memory} GB`) : t.notSent },
    { key: 'touch', value: String(navigator.maxTouchPoints ?? 0) },
    { key: 'colorDepth', value: `${screen.colorDepth}-bit` },
    { key: 'pixelRatio', value: String(Math.round(window.devicePixelRatio * 100) / 100) },
    { key: 'cookies', value: navigator.cookieEnabled ? t.on : t.off },
    { key: 'doNotTrack', value: navigator.doNotTrack === '1' ? t.on : t.off },
    { key: 'gpc', value: nav.globalPrivacyControl ? t.on : t.off },
    { key: 'canvas', value: canvasHash() ?? t.notSent },
    { key: 'fonts', value: `${countInstalledFonts()} / ${PROBE_FONTS.length}` },
  ]
  return { ip, checks, more }
}

export default function BrowserFingerprintTool({ t = FINGERPRINT, lang }: { t?: FingerprintStrings; lang?: string }) {
  const [report, setReport] = useState<Report | null>(null)
  const [running, setRunning] = useState(true)

  // The first run starts as the page loads; `running` already starts out true.
  useEffect(() => {
    let live = true
    collect(t, lang).then(r => { if (live) { setReport(r); setRunning(false) } })
    return () => { live = false }
  }, [t, lang])

  const run = () => {
    setRunning(true)
    collect(t, lang).then(setReport).finally(() => setRunning(false))
  }

  const bad = report?.checks.filter(c => c.level === 'bad').length ?? 0
  const warn = report?.checks.filter(c => c.level === 'warn').length ?? 0
  const summary = bad ? fill(t.summaryBad, { count: bad }) : warn ? fill(t.summaryWarn, { count: warn }) : t.summaryOk
  const color = bad ? 'var(--bad)' : warn ? 'var(--warn)' : 'var(--ok)'
  const ip = report?.ip
  const place = ip?.status === 'success'
    ? [ip.city, countryName(lang, ip.countryCode, ip.country)].filter(Boolean).join(', ')
    : t.noGeo

  return (
    <div className="w-full max-w-3xl mx-auto">
      {running && !report && (
        <div className="flex items-center justify-center gap-3 py-12 text-sm text-ink-3">
          <div className="w-5 h-5 border-2 border-brand border-t-transparent rounded-full animate-spin" />
          {t.running}
        </div>
      )}

      {report && (
        <div className={`space-y-4 transition-opacity ${running ? 'opacity-50' : ''}`}>
          <div className="p-4 rounded-xl border flex items-start gap-3 flex-wrap" style={{ borderColor: `color-mix(in srgb, ${color} 30%, transparent)`, background: `color-mix(in srgb, ${color} 5%, transparent)` }}>
            <div className="min-w-0 me-auto">
              <p className="text-base font-semibold" style={{ color }}>{summary}</p>
              {ip?.clientIp && <p className="text-xs text-ink-3 font-mono mt-1">{fill(t.ipLine, { ip: ip.clientIp, place })}</p>}
            </div>
            <button type="button" onClick={run} disabled={running} className="text-xs font-semibold text-brand-ink hover:underline disabled:opacity-40">{t.again}</button>
          </div>

          <ul className="rounded-xl border border-line divide-y divide-line">
            {report.checks.map(c => (
              <li key={c.key} className="flex items-start gap-3 px-4 py-3">
                <span className="mt-0.5 w-5 h-5 flex-shrink-0 rounded-full flex items-center justify-center text-[11px] font-bold" style={chipStyle(LEVEL_COLOR[c.level])} aria-hidden>
                  {LEVEL_MARK[c.level]}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-ink">{t.checks[c.key]}</p>
                  <p className="text-xs text-ink-2 break-words">{c.text}</p>
                </div>
              </li>
            ))}
          </ul>

          <details className="rounded-xl border border-line">
            <summary className="px-4 py-3 text-sm font-medium text-ink cursor-pointer">{t.moreTitle}</summary>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-px bg-line border-t border-line">
              {report.more.map(m => (
                <div key={m.key} className={`bg-surface px-4 py-2.5 min-w-0 ${m.key === 'userAgent' ? 'sm:col-span-2' : ''}`}>
                  <dt className="text-xs text-ink-3 font-mono">{t.more[m.key]}</dt>
                  <dd className="text-xs text-ink font-mono break-all" dir="ltr">{m.value}</dd>
                </div>
              ))}
            </dl>
          </details>
        </div>
      )}

      <p className="text-xs text-ink-3 mt-4">{t.private}</p>
    </div>
  )
}
